import { MetadataRoute } from 'next';
import { defaultLocale, getSiteUrl, locales } from '@/config';
import { getPathname } from '@/navigation';
import { Locale } from '@/i18n/request';
import { getPublishedBlogIds } from '@/lib/data/blogs';
import { getPublishedProjectIds } from '@/lib/data/projects';
import { cachePublicQueryWithSnapshot } from '@/lib/data/public-cache';
import { PUBLIC_CACHE_TAGS } from '@/lib/data/public-cache-tags';
import { prisma } from '@/lib/prisma';

type SitemapEntries = {
  blogIds: string[];
  tagNames: string[];
  categoryNames: string[];
  projectIds: string[];
};

const hasPublishedBlog = {
  deletedAt: null,
  blogs: {
    some: { deletedAt: null, translations: { some: { published: true } } },
  },
} as const;

const getSitemapEntries = cachePublicQueryWithSnapshot(
  'sitemap',
  [
    PUBLIC_CACHE_TAGS.blogs,
    PUBLIC_CACHE_TAGS.tags,
    PUBLIC_CACHE_TAGS.categories,
    PUBLIC_CACHE_TAGS.projects,
  ],
  async (): Promise<SitemapEntries> => {
    const [blogIds, tags, categories, projectIds] = await Promise.all([
      getPublishedBlogIds(),
      prisma.tag.findMany({
        where: hasPublishedBlog,
        select: { name: true },
        orderBy: { name: 'asc' },
      }),
      prisma.category.findMany({
        where: hasPublishedBlog,
        select: { name: true },
        orderBy: { name: 'asc' },
      }),
      getPublishedProjectIds(),
    ]);

    return {
      blogIds,
      tagNames: tags.map(({ name }) => name),
      categoryNames: categories.map(({ name }) => name),
      projectIds,
    };
  },
  (snapshot): SitemapEntries => ({
    blogIds: snapshot?.blogs.map(({ id }) => id) ?? [],
    tagNames: snapshot?.tags.map(({ name }) => name) ?? [],
    categoryNames: snapshot?.categories.map(({ name }) => name) ?? [],
    projectIds: snapshot?.projects.map(({ id }) => id) ?? [],
  }),
);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { blogIds, tagNames, categoryNames, projectIds } =
    await getSitemapEntries();

  return [
    getEntry('/'),
    getEntry('/blog'),
    getEntry('/about-me'),
    getEntry('/project'),
    getEntry('/faq'),
    getEntry('/contact'),
    getEntry('/privacy'),
    getEntry('/terms'),
    ...blogIds.map((id) =>
      getEntry({ pathname: '/blog/[id]', params: { id } }),
    ),
    ...tagNames.map((name) =>
      getEntry({ pathname: '/blog/tag/[name]', params: { name } }),
    ),
    ...categoryNames.map((name) =>
      getEntry({ pathname: '/blog/category/[name]', params: { name } }),
    ),
    ...projectIds.map((id) =>
      getEntry({ pathname: '/project/[id]', params: { id } }),
    ),
  ];
}

type Href = Parameters<typeof getPathname>[0]['href'];

function getEntry(href: Href) {
  return {
    url: getUrl(href, defaultLocale),
    alternates: {
      languages: Object.fromEntries(
        locales.map((locale) => [locale, getUrl(href, locale)]),
      ),
    },
  };
}

function getUrl(href: Href, locale: Locale) {
  const pathname = getPathname({ locale, href });
  return `${getSiteUrl()}/${locale}${pathname === '/' ? '' : pathname}`;
}
