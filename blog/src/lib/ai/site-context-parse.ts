import { decodeHtmlEntities } from '@/lib/html-entities';

export function stripHtmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Bundan kısa `<main>`, asıl içerik tarayıcıda çizilen bir kabuktur. */
const MIN_MAIN_TEXT = 200;

/**
 * Sayfanın asıl metni. Menü ve alt bilgi her sayfada aynıdır; kısa bir
 * alıntının tamamını doldurup ürünü anlatan metni dışarıda bırakır.
 */
export function extractMainText(html: string): string {
  const visible = html.replace(
    /<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/gi,
    ' ',
  );
  const main = visible.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  const mainText = main ? stripHtmlToText(main) : '';
  const text =
    mainText.length >= MIN_MAIN_TEXT
      ? mainText
      : stripHtmlToText(
          visible
            .replace(/<title\b[\s\S]*?<\/title>/gi, ' ')
            .replace(/<(nav|footer)\b[\s\S]*?<\/\1>/gi, ' '),
        );

  return decodeHtmlEntities(text).replace(/\s+/g, ' ').trim();
}

const SNIPPET_LENGTH = 1_500;

export function buildPageSnippet(html: string): string {
  return extractMainText(html).slice(0, SNIPPET_LENGTH);
}

const SIGNAL_PATTERNS: Array<[RegExp, string]> = [
  [/\/_next\//, 'built with Next.js'],
  [/\/wp-content\//, 'built with WordPress'],
  [/(?:wa\.me|api\.whatsapp\.com)\//i, 'WhatsApp contact link'],
  [/href=["']tel:/i, 'click-to-call phone link'],
  [/(?:google\.[a-z.]+\/maps|maps\.google\.)/i, 'Google Maps directions or map'],
  [/<form\b/i, 'form on the page'],
  [/<input[^>]+type=["']search["']|role=["']search["']/i, 'on-site search'],
  [/apps\.apple\.com|play\.google\.com\/store/i, 'mobile app store links'],
  [/<link[^>]+rel=["']manifest["']/i, 'web app manifest (installable)'],
];

/** Sayfanın kodunda gerçekten görülen işlevler; modelin tahmin etmesi gerekmez. */
export function extractSiteSignals(html: string): string[] {
  const signals = SIGNAL_PATTERNS.filter(([pattern]) => pattern.test(html)).map(
    ([, label]) => label,
  );

  const languages = new Set(
    [...html.matchAll(/hreflang=["']([a-z]{2})(?:-[a-z]+)?["']/gi)].map(
      (match) => match[1].toLowerCase(),
    ),
  );
  if (languages.size > 1) {
    signals.push(`available in ${languages.size} languages: ${[...languages].join(', ')}`);
  }

  const schemaTypes = new Set(
    [...html.matchAll(/"@type"\s*:\s*"([A-Za-z]+)"/g)].map((match) => match[1]),
  );
  if (schemaTypes.size > 0) {
    signals.push(
      `structured data for search engines: ${[...schemaTypes].slice(0, 5).join(', ')}`,
    );
  }

  return signals;
}

export function extractHtmlTitle(html: string): string | undefined {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match?.[1] && decodeHtmlEntities(match[1]).replace(/\s+/g, ' ').trim();
}

export function extractMetaContent(
  html: string,
  attr: 'name' | 'property',
  value: string,
): string | undefined {
  const forward = new RegExp(
    `<meta[^>]+${attr}=["']${value}["'][^>]+content=["']([^"']+)["']`,
    'i',
  );
  const reverse = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+${attr}=["']${value}["']`,
    'i',
  );

  const content = html.match(forward)?.[1] ?? html.match(reverse)?.[1];
  return content && decodeHtmlEntities(content).trim();
}

export function extractHeadings(html: string, limit = 12): string[] {
  const headings: string[] = [];
  const pattern = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi;
  let match = pattern.exec(html);

  while (match && headings.length < limit) {
    const text = decodeHtmlEntities(stripHtmlToText(match[1] ?? ''));
    if (text.length >= 3) {
      headings.push(text);
    }
    match = pattern.exec(html);
  }

  return [...new Set(headings)];
}

export function extractInternalPaths(html: string, baseUrl: URL): string[] {
  const paths = new Set<string>();
  const pattern = /<a[^>]+href=["']([^"'#]+)["']/gi;
  let match = pattern.exec(html);

  while (match && paths.size < 24) {
    const href = match[1];
    if (
      !href ||
      href.startsWith('javascript:') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:')
    ) {
      match = pattern.exec(html);
      continue;
    }

    try {
      const resolved = new URL(href, baseUrl);
      if (resolved.origin !== baseUrl.origin) {
        match = pattern.exec(html);
        continue;
      }

      const path =
        resolved.pathname === '/'
          ? '/'
          : resolved.pathname.replace(/\/$/, '') || '/';
      paths.add(path);
    } catch {
      // Skip invalid URLs in markup.
    }

    match = pattern.exec(html);
  }

  return [...paths];
}

export function htmlLooksLikeAuthPage(html: string): boolean {
  const hasPasswordField = /<input[^>]+type=["']password["']/i.test(html);
  const hasAuthPath = AUTH_PATH_PATTERN.test(html);
  const hasLoginCopy = /log\s*in|sign\s*in|giri[sş]\s*yap/i.test(html);

  return hasPasswordField && (hasAuthPath || hasLoginCopy);
}

const AUTH_PATH_PATTERN =
  /\/(login|signin|sign-in|auth|giris|kayit|register)\b/i;

export const PUBLIC_SITE_PATH =
  /\/(about|features|pricing|product|solutions|services|platform|how-it-works|faq|docs|contact|blog)(\/|$)/i;

export const PROTECTED_SITE_PATH =
  /\/(dashboard|admin|panel|app|account|home|workspace|console|portal|manage|settings)(\/|$)/i;

export function isInterestingSitePath(path: string): boolean {
  return (
    path !== '/' &&
    (PUBLIC_SITE_PATH.test(path) || PROTECTED_SITE_PATH.test(path))
  );
}
