import 'server-only';

import type { SiteSnippetType } from '@prisma/client';
import sampleSize from 'lodash/sampleSize';

import { cachePublicQueryWithSnapshot } from '@/lib/data/public-cache';
import { PUBLIC_CACHE_TAGS } from '@/lib/data/public-cache-tags';
import { revalidateSiteSnippets } from '@/lib/revalidate-public';
import type { PageSize } from '@/lib/pagination';
import {
  queryAllSnippetsForAdmin,
  querySnippetLines,
  querySnippetsForAdmin,
  repairSiteSnippetsCatalog,
  replaceSiteSnippetsInDb,
} from '@/lib/site-snippets/store';

export type {
  ReplaceSiteSnippetsInput,
  SiteSnippetDto,
} from '@/lib/site-snippets/types';

/** Boş dizi dönerse çağıran, çeviri dosyasındaki varsayılan metinleri kullanır. */
export const getSiteSnippetLines = cachePublicQueryWithSnapshot(
  'site-snippet-lines',
  [PUBLIC_CACHE_TAGS.siteSnippets],
  (locale: string, type: SiteSnippetType) =>
    querySnippetLines(locale, type, true),
  (snapshot, locale, type) =>
    (snapshot?.siteSnippets ?? [])
      .filter(
        (line) => line.isActive && line.locale === locale && line.type === type,
      )
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((line) => line.content),
);

const ROTATING_LINE_COUNT = 12;

/**
 * Sırayla dönen metinler için rastgele birkaç satır. Tamamı her sayfanın
 * HTML'ine eklenmesin diye sınırlıdır; panelde satır yoksa `defaults` kullanılır.
 */
export async function pickSnippetLines(
  locale: string,
  type: SiteSnippetType,
  defaults: string[],
): Promise<string[]> {
  const lines = await getSiteSnippetLines(locale, type);
  return sampleSize(lines.length > 0 ? lines : defaults, ROTATING_LINE_COUNT);
}

export async function getAllSiteSnippetsForAdmin(
  locale: string,
  type: SiteSnippetType
) {
  return queryAllSnippetsForAdmin(locale, type);
}

export async function repairSiteSnippets() {
  await repairSiteSnippetsCatalog();
}

export async function getSiteSnippetsForAdmin(
  locale: string,
  type: SiteSnippetType,
  page = 1,
  limit: PageSize = 100
) {
  return querySnippetsForAdmin(locale, type, page, limit);
}

export async function replaceSiteSnippets(
  input: Parameters<typeof replaceSiteSnippetsInDb>[0]
) {
  const result = await replaceSiteSnippetsInDb(input);
  revalidateSiteSnippets();
  return result;
}
