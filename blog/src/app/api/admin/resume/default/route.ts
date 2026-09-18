import { NextResponse } from 'next/server';
import { z } from 'zod';
import { PERMISSIONS } from '@/lib/auth/permissions';
import { requirePermission } from '@/lib/auth/guards';
import { setDefaultSiteResume } from '@/lib/site-resume';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

const bodySchema = z.object({ id: z.string().min(1) });

/** CV'ler arasından varsayılanı seçer. */
export async function PUT(request: Request) {
  const context = await requirePermission(PERMISSIONS['resume:update']);
  if (!context) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = bodySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? 'Invalid payload' },
        { status: 400 }
      );
    }

    const resume = await setDefaultSiteResume(parsed.data.id);

    if (!resume) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json({
      data: {
        id: resume.id,
        label: resume.label,
        url: resume.url,
        fileName: resume.fileName,
        isDefault: resume.isDefault,
        createdAt: resume.createdAt.toISOString(),
        updatedAt: resume.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    logger.error('Failed to set default resume', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
