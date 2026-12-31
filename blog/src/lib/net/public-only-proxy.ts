import 'server-only';

import { createServer, request as httpRequest } from 'node:http';
import { connect, type AddressInfo, type Socket } from 'node:net';
import { resolvePublicAddress } from '@/lib/net/public-address';

export type PublicOnlyProxy = {
  url: string;
  close: () => Promise<void>;
};

type Resolve = (hostname: string) => Promise<string | null>;

/**
 * Ekran görüntüsü tarayıcısının bütün trafiğini taşıyan yerel vekil sunucu.
 * İç ağ adreslerine giden bağlantıları reddeder ve denetlediği IP'ye bağlanır.
 *
 * Playwright `route` bunun yerine geçmez: yönlendirilen istekler ve WebSocket
 * bağlantıları oraya hiç düşmez.
 */
export async function startPublicOnlyProxy(
  resolve: Resolve = resolvePublicAddress
): Promise<PublicOnlyProxy> {
  const sockets = new Set<Socket>();

  const server = createServer(async (req, res) => {
    let target: URL;
    try {
      target = new URL(req.url ?? '');
    } catch {
      res.writeHead(400).end();
      return;
    }

    const address =
      target.protocol === 'http:' ? await resolve(target.hostname) : null;
    if (!address) {
      res.writeHead(403).end();
      return;
    }

    const upstream = httpRequest(
      {
        host: address,
        port: target.port || 80,
        method: req.method,
        path: `${target.pathname}${target.search}`,
        headers: { ...req.headers, host: target.host },
        setHost: false,
      },
      (response) => {
        res.writeHead(response.statusCode ?? 502, response.headers);
        response.pipe(res);
      }
    );
    upstream.on('error', () => {
      if (res.headersSent) res.destroy();
      else res.writeHead(502).end();
    });
    res.on('close', () => upstream.destroy());
    req.pipe(upstream);
  });

  server.on('connect', async (req, client: Socket, head: Buffer) => {
    client.on('error', () => client.destroy());

    const separator = (req.url ?? '').lastIndexOf(':');
    const hostname = (req.url ?? '').slice(0, separator);
    const port = Number((req.url ?? '').slice(separator + 1));
    const address = hostname && port ? await resolve(hostname) : null;

    if (!address) {
      client.end('HTTP/1.1 403 Forbidden\r\n\r\n');
      return;
    }
    if (client.destroyed) return;

    const upstream = connect(port, address, () => {
      client.write('HTTP/1.1 200 Connection Established\r\n\r\n');
      upstream.write(head);
      upstream.pipe(client);
      client.pipe(upstream);
    });
    sockets.add(upstream);
    upstream.on('error', () => client.destroy());
    upstream.on('close', () => {
      sockets.delete(upstream);
      client.destroy();
    });
    client.on('close', () => upstream.destroy());
  });

  server.on('connection', (socket) => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
  });

  await new Promise<void>((done, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', done);
  });

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () =>
      new Promise((done) => {
        server.close(() => done());
        for (const socket of sockets) socket.destroy();
      }),
  };
}
