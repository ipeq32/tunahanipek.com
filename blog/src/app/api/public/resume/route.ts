import { NextResponse } from 'next/server';

import { getSiteResume } from '@/lib/site-resume';

/** Önbellekten sunulur; CV değişince `revalidateSiteResume` yeniler. */
export const dynamic = 'force-static';

export async function GET() {
  const resume = await getSiteResume();
  return resume
    ? NextResponse.json(resume)
    : NextResponse.json({ error: 'Not found' }, { status: 404 });
}
