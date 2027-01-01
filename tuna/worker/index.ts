/**
 * Statik dosyaların önündeki ince katman: terminale metin, tarayıcıya sayfa
 * verir ve durum sayfalarını kendi kodlarıyla döndürür. Diğer her şey (yazı
 * tipi, simge) buraya uğramadan, ücretsiz statik sunumdan gelir.
 */
type Env = { ASSETS: { fetch(request: Request | URL): Promise<Response> } };

const TERMINALS = /^(curl|wget|httpie|xh|libfetch|aria2)\b|powershell/i;
const YEARS = ['2013', '2019', '2022', '2024', '2026'];
const CODES = ['404', '418', '429', '451', '500'];

/** `_headers` dosyası Worker'ın verdiği yanıtlara uygulanmaz; aynı kurallar burada da eklenir. */
const SECURITY = {
  // Dışarıdan hiçbir kod yüklenmez: sayfadaki "izleyici yok" sözü burada tutulur.
  'content-security-policy':
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
};

function reply(response: Response, status: number, extra: Record<string, string> = {}): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries({ ...SECURITY, vary: 'User-Agent', ...extra })) headers.set(name, value);
  return new Response(response.body, { status, headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { ...SECURITY, allow: 'GET, HEAD' } });
    }

    const url = new URL(request.url);
    const terminal = TERMINALS.test(request.headers.get('user-agent') ?? '');
    // `curl tuna.hn` şifresiz bağlanır ve yönlendirmeyi izlemez; yalnızca tarayıcı https'e gönderilir.
    if (url.protocol === 'http:' && !terminal) {
      url.protocol = 'https:';
      return new Response(null, { status: 301, headers: { ...SECURITY, location: url.href, vary: 'User-Agent' } });
    }

    const [, english, rest] = /^(\/en(?=\/|$))?\/?(.*?)\/?$/.exec(url.pathname) ?? [];
    const locale = english ? 'en' : 'tr';
    const home = english ? '/en/' : '/';
    const isYear = YEARS.includes(rest);
    const known = rest === '' || isYear || CODES.includes(rest);
    const code = isYear || rest === '' ? null : known ? rest : '404';
    const status = code ? Number(code) : 200;

    if (terminal) {
      const name = code ? `${locale}-${code}` : rest ? `${locale}-${rest}` : locale;
      const text = await env.ASSETS.fetch(new URL(`/metin/${name}.txt`, url));
      return reply(text, status, { 'content-type': 'text/plain; charset=utf-8' });
    }

    if (isYear) return new Response(null, { status: 302, headers: { ...SECURITY, location: `${home}#y${rest}`, vary: 'User-Agent' } });

    if (!code) {
      // İstek olduğu gibi geçer ki değişmeyen sayfa 304 dönebilsin.
      const page = await env.ASSETS.fetch(new Request(new URL(home, url), request));
      return page.status === 304 ? page : reply(page, page.status);
    }

    // Astro kökteki 404 ve 500 sayfalarını klasör yerine tek dosya olarak yazar.
    const file = !english && (code === '404' || code === '500') ? `/${code}` : `${home}${code}/`;
    return reply(await env.ASSETS.fetch(new URL(file, url)), status);
  },
};
