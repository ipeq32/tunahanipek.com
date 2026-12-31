import { defaultLocale, getSiteUrl } from '@/config';
import { getPublishedBlogs } from '@/lib/data/blogs';
import { withPublicDataFallback } from '@/lib/data/with-public-data-fallback';
import { getActiveLanguages } from '@/lib/languages';
import { queryPublishedBlogsFromSnapshot } from '@/lib/public-snapshot/query';
import type { IGetBlog } from '@/types/blog';

/** Önbellekten sunulur; yazılar değişince etiketiyle birlikte yenilenir. */
export const dynamic = 'force-static';

const FEED_SIZE = 20;

function blogLink(id: string, locale: string): string {
  return `${getSiteUrl()}/${locale}/blog/${id}`;
}

function buildRssItem(blog: IGetBlog, locale: string): string {
  const canonical = blogLink(blog.id, locale);
  const description = blog.summary.replace(/<[^>]*>/g, '');
  const alternates = blog.availableLocales
    .map(
      (code) =>
        `<xhtml:link rel="alternate" hreflang="${code}" href="${blogLink(blog.id, code)}" />`,
    )
    .join('');

  return `
    <item>
      <title><![CDATA[${blog.title}]]></title>
      <link>${canonical}</link>
      <guid isPermaLink="true">${canonical}</guid>
      ${alternates}
      <pubDate>${blog.createdAt.toUTCString()}</pubDate>
      <description><![CDATA[${description}]]></description>
      <author><![CDATA[${blog.author.name}]]></author>
    </item>`;
}

export async function GET() {
  const languages = await getActiveLanguages();
  const locale = languages.find((l) => l.isDefault)?.code ?? defaultLocale;
  const {
    value: { data: blogs },
  } = await withPublicDataFallback(
    'feed',
    () => getPublishedBlogs(1, FEED_SIZE, { locale }),
    { data: [], total: 0, page: 1, limit: FEED_SIZE },
    {
      fromSnapshot: (snapshot) =>
        queryPublishedBlogsFromSnapshot(snapshot, 1, FEED_SIZE, { locale }),
    },
  );

  const items = blogs.map((blog) => buildRssItem(blog, locale)).join('');

  const siteUrl = getSiteUrl();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <channel>
    <title>Tunahan İPEK Blog</title>
    <link>${siteUrl}/${locale}/blog</link>
    <description>Latest blog posts</description>
    <language>${locale}</language>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
