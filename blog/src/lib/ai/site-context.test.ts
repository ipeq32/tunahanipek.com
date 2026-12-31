import { describe, expect, it } from 'vitest';

import {
  buildPageSnippet,
  extractHeadings,
  extractHtmlTitle,
  extractInternalPaths,
  extractMetaContent,
  extractSiteSignals,
  htmlLooksLikeAuthPage,
  stripHtmlToText,
} from '@/lib/ai/site-context-parse';

describe('site-context', () => {
  it('extracts title, meta, and headings', () => {
    const html = `
      <html>
        <head>
          <title>Kshup — QR Menu</title>
          <meta name="description" content="Digital menu platform" />
        </head>
        <body>
          <h1>Welcome</h1>
          <h2>Features</h2>
        </body>
      </html>
    `;

    expect(extractHtmlTitle(html)).toBe('Kshup — QR Menu');
    expect(extractMetaContent(html, 'name', 'description')).toBe(
      'Digital menu platform',
    );
    expect(extractHeadings(html)).toEqual(['Welcome', 'Features']);
  });

  it('collects same-origin navigation paths', () => {
    const html = `
      <a href="/about">About</a>
      <a href="https://example.com/pricing">Pricing</a>
      <a href="https://other.com/x">External</a>
    `;

    expect(
      extractInternalPaths(html, new URL('https://example.com')),
    ).toEqual(['/about', '/pricing']);
  });

  it('strips scripts and tags from snippets', () => {
    const text = stripHtmlToText(
      '<script>alert(1)</script><p>Hello <strong>world</strong></p>',
    );
    expect(text).toBe('Hello world');
  });

  it('detects auth pages in static html', () => {
    expect(
      htmlLooksLikeAuthPage(
        '<form><input type="password" /><button>Sign in</button></form>',
      ),
    ).toBe(true);
    expect(htmlLooksLikeAuthPage('<h1>Welcome to our product</h1>')).toBe(false);
  });

  it('samples the page text instead of the menu', () => {
    const story = 'Randevu alın, yol tarifi görün ve salona yazın. '.repeat(6);
    expect(
      buildPageSnippet(
        `<title>Salon</title><nav>Ana Sayfa Hakkımızda</nav><main><p>${story}</p></main><footer>KVKK</footer>`,
      ),
    ).toBe(story.trim());
    expect(
      buildPageSnippet(
        '<nav>Menü</nav><main></main><div>Spa &amp; masaj</div><footer>KVKK</footer>',
      ),
    ).toBe('Spa & masaj');
  });

  it('reports functions found in the page code', () => {
    const html = `<script src="/_next/static/a.js"></script>
      <link rel="alternate" hreflang="tr" href="/tr"><link rel="alternate" hreflang="en-US" href="/en">
      <a href="https://wa.me/90">Yaz</a><script type="application/ld+json">{"@type":"LocalBusiness"}</script>`;
    expect(extractSiteSignals(html)).toEqual([
      'built with Next.js',
      'WhatsApp contact link',
      'available in 2 languages: tr, en',
      'structured data for search engines: LocalBusiness',
    ]);
    expect(extractSiteSignals('<p>Boş</p>')).toEqual([]);
  });
});
