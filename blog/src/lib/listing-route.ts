import {
  DEFAULT_PAGE_SIZE,
  type PageSize,
  parseLimit,
  parsePage,
} from '@/lib/pagination';

/** Önbellekteki listelerin, filtre ve sayfa numarası okuyan dinamik karşılığı. */
export const LISTING_SEGMENT = 'listing';

const LISTING_PATH_PATTERN =
  /^\/([a-z]{2})\/(blog(?:\/(?:tag|category)\/[^/]+)?|project)\/?$/;

function isFiltered(params: URLSearchParams): boolean {
  return (
    ['q', 'tag', 'category'].some((key) => params.get(key)?.trim()) ||
    parsePage(params.get('page')) > 1 ||
    parseLimit(params.get('limit')) !== DEFAULT_PAGE_SIZE
  );
}

/**
 * `/tr/blog?page=2` → `/tr/listing/blog`. Filtre yoksa null: liste önbellekten
 * gelir ve fonksiyon çalışmaz.
 */
export function resolveListingPath(
  pathname: string,
  params: URLSearchParams,
): string | null {
  const match = LISTING_PATH_PATTERN.exec(pathname);
  if (!match || !isFiltered(params)) return null;
  return `/${match[1]}/${LISTING_SEGMENT}/${match[2]}`;
}

export function stripListingSegment(pathname: string): string {
  const prefix = `/${LISTING_SEGMENT}/`;
  return pathname.startsWith(prefix)
    ? `/${pathname.slice(prefix.length)}`
    : pathname;
}

export type ListingQuery = {
  page: number;
  limit: PageSize;
  search?: string;
  tag?: string;
  category?: string;
};

export type ListingSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

/** Önbellekteki sayfanın gösterdiği liste: ilk sayfa, filtresiz. */
export const DEFAULT_LISTING_QUERY: ListingQuery = {
  page: 1,
  limit: DEFAULT_PAGE_SIZE,
};

export async function readListingQuery(
  searchParams: ListingSearchParams,
): Promise<ListingQuery> {
  const params = await searchParams;
  const read = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value)?.trim() || undefined;
  };

  return {
    page: parsePage(read('page')),
    limit: parseLimit(read('limit') ?? DEFAULT_PAGE_SIZE),
    search: read('q'),
    tag: read('tag'),
    category: read('category'),
  };
}
