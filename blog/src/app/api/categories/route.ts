import { NextResponse } from 'next/server';

import { getAllCategories } from '@/lib/blog-taxonomy';

/** Önbellekten sunulur; yazılar değişince etiketiyle birlikte yenilenir. */
export const dynamic = 'force-static';

export async function GET() {
  return NextResponse.json({ data: await getAllCategories() });
}
