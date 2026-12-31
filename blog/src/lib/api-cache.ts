export const PUBLIC_READ_CACHE_CONTROL =
  'public, s-maxage=60, stale-while-revalidate=120';

export const PUBLIC_READ_CACHE_HEADERS = {
  'Cache-Control': PUBLIC_READ_CACHE_CONTROL,
} as const;
