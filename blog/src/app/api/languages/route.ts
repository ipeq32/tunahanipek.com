import { NextResponse } from 'next/server';

import { getActiveLanguages } from '@/lib/languages';

/** Önbellekten sunulur; diller yalnızca veritabanından elle değişir. */
export const dynamic = 'force-static';

export async function GET() {
  return NextResponse.json({ data: await getActiveLanguages() });
}
