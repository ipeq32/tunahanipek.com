import { getPublishedBlogs } from '@/lib/data/blogs';
import { DEFAULT_PAGE_SIZE, parseLimit, parsePage } from '@/lib/pagination';
import { logger } from '@/lib/logger';
import { apiError } from '@/lib/api-i18n';
import { resolveRequestLocale } from '@/lib/languages';
import { PUBLIC_READ_CACHE_HEADERS } from '@/lib/api-cache';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const locale = await resolveRequestLocale(request);
  const { searchParams } = new URL(request.url);
  const page = parsePage(searchParams.get('page'));
  const limit = parseLimit(searchParams.get('limit') ?? DEFAULT_PAGE_SIZE);

  try {
    const { data, total } = await getPublishedBlogs(page, limit, {
      locale,
      search: searchParams.get('q') ?? undefined,
      tag: searchParams.get('tag') ?? undefined,
      category: searchParams.get('category') ?? undefined,
    });

    return NextResponse.json(
      { data, total, page, limit, locale },
      { status: 200, headers: PUBLIC_READ_CACHE_HEADERS },
    );
  } catch (error) {
    logger.error('Failed to fetch blogs', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return apiError(request, 'internalError', 500);
  }
}
