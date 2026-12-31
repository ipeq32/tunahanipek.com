
import { cachePublicQueryWithSnapshot } from '@/lib/data/public-cache';
import { PUBLIC_CACHE_TAGS } from '@/lib/data/public-cache-tags';
import { prisma } from '@/lib/prisma';
import {
  queryCategoriesFromSnapshot,
  queryTagsFromSnapshot,
} from '@/lib/public-snapshot/query';

function parseNames(input?: string): string[] {
  if (!input?.trim()) return [];
  return [...new Set(input.split(',').map((n) => n.trim()).filter(Boolean))];
}

export function parseTagNames(tags?: string): string[] {
  return parseNames(tags).map((n) => n.toLowerCase());
}

export function parseCategoryNames(categories?: string): string[] {
  return parseNames(categories);
}

export async function syncBlogTaxonomy(
  blogId: string,
  tagsInput?: string,
  categoriesInput?: string
) {
  const tagNames = parseTagNames(tagsInput);
  const categoryNames = parseCategoryNames(categoriesInput);

  await prisma.blog.update({
    where: { id: blogId },
    data: {
      tags: {
        set: [],
        connectOrCreate: tagNames.map((name) => ({
          where: { name },
          create: { name },
        })),
      },
      categories: {
        set: [],
        connectOrCreate: categoryNames.map((name) => ({
          where: { name },
          create: { name },
        })),
      },
    },
  });
}

export const getAllTags = cachePublicQueryWithSnapshot(
  'blog-tags',
  [PUBLIC_CACHE_TAGS.tags],
  () =>
    prisma.tag.findMany({
      where: { deletedAt: null },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    }),
  (snapshot) => (snapshot ? queryTagsFromSnapshot(snapshot) : []),
);

export const getAllCategories = cachePublicQueryWithSnapshot(
  'blog-categories',
  [PUBLIC_CACHE_TAGS.categories],
  () =>
    prisma.category.findMany({
      where: { deletedAt: null },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    }),
  (snapshot) => (snapshot ? queryCategoriesFromSnapshot(snapshot) : []),
);
