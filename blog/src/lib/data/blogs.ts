import { cache } from 'react';

import type { Prisma } from '@prisma/client';
import { cachePublicQuery, limitPageLifetime } from '@/lib/data/public-cache';
import { PUBLIC_CACHE_TAGS } from '@/lib/data/public-cache-tags';
import { prisma } from '@/lib/prisma';
import {
  blogDetailInclude,
  blogListInclude,
  mapBlogToResponse,
} from '@/lib/blog-mapper';
import {
  blogSearchFilter,
  publishedTranslationFilter,
} from '@/lib/published-translation-query';
import { resolveLanguageCode } from '@/lib/languages';
import { isUuid } from '@/lib/uuid';
import {
  buildPaginatedResult,
  DEFAULT_PAGE_SIZE,
  type PageSize,
  type PaginatedResult,
} from '@/lib/pagination';
import { IGetBlog } from '@/types/blog';

type BlogListResult = {
  data: IGetBlog[];
  total: number;
  page: number;
  limit: number;
};

type BlogFilters = {
  search?: string;
  tag?: string;
  category?: string;
  locale?: string;
};

async function buildWhere(filters: BlogFilters, locale: string) {
  const search = filters.search?.trim();
  const tag = filters.tag?.trim().toLowerCase();
  const category = filters.category?.trim();

  return {
    deletedAt: null,
    translations: blogSearchFilter(locale, search),
    ...(tag
      ? { tags: { some: { name: tag, deletedAt: null } } }
      : {}),
    ...(category
      ? { categories: { some: { name: category, deletedAt: null } } }
      : {}),
  };
}

async function queryPublishedBlogs(
  page: number,
  limit: number,
  locale: string,
  filters: Omit<BlogFilters, 'locale'>,
): Promise<BlogListResult> {
  const offset = (page - 1) * limit;
  const where = await buildWhere(filters, locale);

  const [total, blogs] = await Promise.all([
    prisma.blog.count({ where }),
    prisma.blog.findMany({
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
      where,
      include: blogListInclude,
    }),
  ]);

  return {
    data: blogs.map((blog) => mapBlogToResponse(blog, locale)),
    total,
    page,
    limit,
  };
}

const getCachedPublishedBlogs = cachePublicQuery(
  'published-blogs',
  [PUBLIC_CACHE_TAGS.blogs],
  queryPublishedBlogs,
);

/** Arama dışındaki listeler, içerik değişene kadar önbellekten gelir. */
export async function getPublishedBlogs(
  page = 1,
  limit: number = DEFAULT_PAGE_SIZE,
  { locale: requestedLocale, search, tag, category }: BlogFilters = {},
): Promise<BlogListResult> {
  const locale = await resolveLanguageCode(requestedLocale);

  if (search?.trim()) {
    return queryPublishedBlogs(page, limit, locale, { search, tag, category });
  }

  const result = await getCachedPublishedBlogs(page, limit, locale, {
    tag,
    category,
  });

  return {
    ...result,
    // Önbellek JSON tutar; tarihler metin olarak döner.
    data: result.data.map((blog) => ({
      ...blog,
      createdAt: new Date(blog.createdAt),
      updatedAt: new Date(blog.updatedAt),
    })),
  };
}

async function fetchPublishedBlogById(
  id: string,
  localeInput?: string,
): Promise<IGetBlog | null> {
  if (!isUuid(id)) return null;
  const locale = await resolveLanguageCode(localeInput);

  try {
    const blog = await prisma.blog.findFirst({
      where: {
        id,
        deletedAt: null,
        translations: publishedTranslationFilter(locale),
      },
      include: blogDetailInclude,
    });

    return blog ? mapBlogToResponse(blog, locale) : null;
  } catch (error) {
    const { loadPublicSnapshot } = await import('@/lib/public-snapshot/load');
    const { queryPublishedBlogByIdFromSnapshot } = await import(
      '@/lib/public-snapshot/query'
    );
    await limitPageLifetime();
    const snapshot = await loadPublicSnapshot();
    const blog =
      snapshot && queryPublishedBlogByIdFromSnapshot(snapshot, id, locale);
    // Yedekte olmaması yazının silindiğini göstermez; 404 önbelleğe girmesin.
    if (!blog) throw error;
    return blog;
  }
}

/** Derlemede önceden üretilecek yazılar. */
export async function getPublishedBlogIds(): Promise<string[]> {
  const blogs = await prisma.blog.findMany({
    where: { deletedAt: null, translations: { some: { published: true } } },
    select: { id: true },
    orderBy: { createdAt: 'desc' },
  });
  return blogs.map((blog) => blog.id);
}

/** Metadata + sayfa dedupe için request-scoped cache. */
export const getPublishedBlogById = cache(fetchPublishedBlogById);

export async function getBlogById(
  id: string,
  localeInput?: string,
  options?: { includeAllTranslations?: boolean },
): Promise<IGetBlog | null> {
  const locale = await resolveLanguageCode(localeInput);

  const blog = await prisma.blog.findUnique({
    where: { id, deletedAt: null },
    include: blogDetailInclude,
  });

  return blog
    ? mapBlogToResponse(blog, locale, {
        includeAllTranslations: options?.includeAllTranslations,
      })
    : null;
}

export async function getAdminBlogs(localeInput?: string): Promise<IGetBlog[]> {
  const result = await getAdminBlogsPaginated(localeInput ?? 'tr', 1, 100);
  return result.data;
}

type AdminBlogFilters = {
  search?: string;
  status?: 'all' | 'published' | 'drafts';
};

export type AdminBlogStats = {
  total: number;
  published: number;
  drafts: number;
};

function buildAdminBlogWhere(
  locale: string,
  filters: AdminBlogFilters = {}
): Prisma.BlogWhereInput {
  const search = filters.search?.trim();
  const conditions: Prisma.BlogWhereInput[] = [{ deletedAt: null }];

  if (filters.status === 'published') {
    conditions.push({
      translations: {
        some: {
          published: true,
          language: { code: locale },
        },
      },
    });
  }

  if (filters.status === 'drafts') {
    conditions.push({
      NOT: {
        translations: {
          some: {
            published: true,
            language: { code: locale },
          },
        },
      },
    });
  }

  if (search) {
    conditions.push({
      OR: [
        {
          translations: {
            some: {
              language: { code: locale },
              title: { contains: search, mode: 'insensitive' },
            },
          },
        },
        {
          author: {
            is: {
              name: { contains: search, mode: 'insensitive' },
            },
          },
        },
      ],
    });
  }

  return { AND: conditions };
}

export async function getAdminBlogStats(
  localeInput?: string
): Promise<AdminBlogStats> {
  const locale = await resolveLanguageCode(localeInput);
  const baseWhere = { deletedAt: null };

  const [total, published] = await Promise.all([
    prisma.blog.count({ where: baseWhere }),
    prisma.blog.count({
      where: {
        ...baseWhere,
        translations: {
          some: {
            published: true,
            language: { code: locale },
          },
        },
      },
    }),
  ]);

  return {
    total,
    published,
    drafts: total - published,
  };
}

export async function getAdminBlogsPaginated(
  localeInput: string,
  page: number,
  limit: PageSize,
  filters: AdminBlogFilters = {}
): Promise<PaginatedResult<IGetBlog> & { stats: AdminBlogStats }> {
  const locale = await resolveLanguageCode(localeInput);
  const skip = (page - 1) * limit;
  const where = buildAdminBlogWhere(locale, filters);

  const [total, blogs, stats] = await Promise.all([
    prisma.blog.count({ where }),
    prisma.blog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: blogDetailInclude,
    }),
    getAdminBlogStats(locale),
  ]);

  return {
    ...buildPaginatedResult(
      blogs.map((blog) =>
        mapBlogToResponse(blog, locale, { includeAllTranslations: true })
      ),
      page,
      limit,
      total
    ),
    stats,
  };
}
