import { NextResponse } from 'next/server';
import { z } from 'zod';
import { PERMISSIONS } from '@/lib/auth/permissions';
import { requirePermission } from '@/lib/auth/guards';
import {
  createSiteResume,
  deleteSiteResume,
  getSiteResumes,
  updateSiteResume,
  type SiteResumeRecord,
} from '@/lib/site-resume';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

const fileNameSchema = z
  .string()
  .min(1)
  .max(255)
  .regex(/\.pdf$/i, 'File name must end with .pdf');

const createSchema = z.object({
  label: z.string().trim().min(1).max(80),
  url: z.string().url(),
  fileName: fileNameSchema,
});

const updateSchema = z.object({
  id: z.string().min(1),
  label: z.string().trim().min(1).max(80).optional(),
  url: z.string().url().optional(),
  fileName: fileNameSchema.optional(),
});

function serialize(resume: SiteResumeRecord) {
  return {
    id: resume.id,
    label: resume.label,
    url: resume.url,
    fileName: resume.fileName,
    isDefault: resume.isDefault,
    createdAt: resume.createdAt.toISOString(),
    updatedAt: resume.updatedAt.toISOString(),
  };
}

export async function GET() {
  const context = await requirePermission(PERMISSIONS['resume:read']);
  if (!context) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const resumes = await getSiteResumes();
    return NextResponse.json({
      data: {
        resumes: resumes.map(serialize),
        defaultId: resumes.find((resume) => resume.isDefault)?.id ?? null,
      },
    });
  } catch (error) {
    logger.error('Failed to fetch resumes', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const context = await requirePermission(PERMISSIONS['resume:update']);
  if (!context) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? 'Invalid payload' },
        { status: 400 }
      );
    }

    const resume = await createSiteResume(parsed.data);
    return NextResponse.json({ data: serialize(resume) }, { status: 201 });
  } catch (error) {
    logger.error('Failed to create resume', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const context = await requirePermission(PERMISSIONS['resume:update']);
  if (!context) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message ?? 'Invalid payload' },
        { status: 400 }
      );
    }

    const { id, ...changes } = parsed.data;
    const resume = await updateSiteResume(id, changes);

    if (!resume) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json({ data: serialize(resume) });
  } catch (error) {
    logger.error('Failed to update resume', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const context = await requirePermission(PERMISSIONS['resume:delete']);
  if (!context) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const id = new URL(request.url).searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }

    const deleted = await deleteSiteResume(id);

    if (!deleted) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error('Failed to delete resume', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
