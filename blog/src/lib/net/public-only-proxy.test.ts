import { createServer, type Server } from 'node:http';
import { connect, type AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { startPublicOnlyProxy, type PublicOnlyProxy } from './public-only-proxy';

let target: Server;
let proxy: PublicOnlyProxy;
let hits = 0;

/** `dis.test` genel, geri kalan her ad iç ağ sayılır. */
const resolve = async (hostname: string) =>
  hostname === 'dis.test' ? '127.0.0.1' : null;

function rawRequest(payload: string): Promise<string> {
  return new Promise((done, fail) => {
    const socket = connect(Number(new URL(proxy.url).port), '127.0.0.1');
    let data = '';
    socket.on('data', (chunk) => (data += chunk));
    socket.on('close', () => done(data));
    socket.on('error', fail);
    socket.write(payload);
  });
}

beforeAll(async () => {
  target = createServer((_req, res) => {
    hits += 1;
    res.end('merhaba');
  });
  await new Promise<void>((done) => target.listen(0, '127.0.0.1', done));
  proxy = await startPublicOnlyProxy(resolve);
});

afterAll(async () => {
  await proxy.close();
  target.close();
});

describe('startPublicOnlyProxy', () => {
  const port = () => (target.address() as AddressInfo).port;

  it('forwards requests to public hosts', async () => {
    const response = await rawRequest(
      `GET http://dis.test:${port()}/ HTTP/1.1\r\nHost: dis.test\r\nConnection: close\r\n\r\n`
    );
    expect(response).toContain('200 OK');
    expect(response).toContain('merhaba');
  });

  it('tunnels CONNECT to public hosts', async () => {
    const response = await rawRequest(
      `CONNECT dis.test:${port()} HTTP/1.1\r\n\r\nGET / HTTP/1.1\r\nHost: dis.test\r\nConnection: close\r\n\r\n`
    );
    expect(response).toContain('200 Connection Established');
    expect(response).toContain('merhaba');
  });

  it('refuses internal hosts without connecting', async () => {
    const before = hits;
    const plain = await rawRequest(
      `GET http://127.0.0.1:${port()}/ HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n`
    );
    const tunnel = await rawRequest(
      `CONNECT 127.0.0.1:${port()} HTTP/1.1\r\n\r\n`
    );
    expect(plain).toContain('403');
    expect(tunnel).toContain('403');
    expect(hits).toBe(before);
  });
});
