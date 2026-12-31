import 'server-only';


import { cachePublicQueryWithSnapshot } from '@/lib/data/public-cache';
import { PUBLIC_CACHE_TAGS } from '@/lib/data/public-cache-tags';
import { revalidateSiteResume } from '@/lib/revalidate-public';
import { prisma } from '@/lib/prisma';
import { deleteUploadedFiles } from '@/lib/uploadthing-server';

export type SiteResumeRecord = {
  id: string;
  label: string;
  url: string;
  fileName: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
};

type SiteResumeRow = {
  id: string;
  label: string;
  url: string;
  fileName: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
};

function toRecord(row: SiteResumeRow): SiteResumeRecord {
  return {
    id: row.id,
    label: row.label,
    url: row.url,
    fileName: row.fileName,
    isDefault: row.isDefault,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/** Yönetim paneli için tüm CV'ler (varsayılan önce, sonra en eski). */
export async function getSiteResumes(): Promise<SiteResumeRecord[]> {
  const rows = await prisma.siteResume.findMany({
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
  });
  return rows.map(toRecord);
}

/** Varsayılan CV (public site / Hakkımda sayfası bunu yayınlar). */
export async function getDefaultSiteResume(): Promise<SiteResumeRecord | null> {
  const row = await prisma.siteResume.findFirst({
    where: { isDefault: true },
    orderBy: { createdAt: 'asc' },
  });
  return row ? toRecord(row) : null;
}

/** Önbellekten JSON olarak döndüğü için tarih metin tutulur. */
export type PublicSiteResume = {
  url: string;
  fileName: string;
  updatedAt: string;
};

/** Cache'li varsayılan CV. */
export const getSiteResume = cachePublicQueryWithSnapshot(
  'site-resume',
  [PUBLIC_CACHE_TAGS.siteResume],
  async (): Promise<PublicSiteResume | null> => {
    const resume = await getDefaultSiteResume();
    return resume
      ? {
          url: resume.url,
          fileName: resume.fileName,
          updatedAt: resume.updatedAt.toISOString(),
        }
      : null;
  },
  (snapshot): PublicSiteResume | null =>
    snapshot?.siteResume
      ? { ...snapshot.siteResume, updatedAt: snapshot.createdAt }
      : null,
);

/** Yeni CV ekler. İlk CV otomatik olarak varsayılan olur. */
export async function createSiteResume(data: {
  label: string;
  url: string;
  fileName: string;
}): Promise<SiteResumeRecord> {
  const row = await prisma.$transaction(async (tx) => {
    const count = await tx.siteResume.count();
    return tx.siteResume.create({
      data: {
        label: data.label,
        url: data.url,
        fileName: data.fileName,
        isDefault: count === 0,
      },
    });
  });

  revalidateSiteResume();
  return toRecord(row);
}

/** Mevcut CV'yi günceller. Dosya değişirse eski PDF UploadThing'den silinir. */
export async function updateSiteResume(
  id: string,
  data: { label?: string; url?: string; fileName?: string }
): Promise<SiteResumeRecord | null> {
  const existing = await prisma.siteResume.findUnique({ where: { id } });
  if (!existing) {
    return null;
  }

  if (data.url && data.url !== existing.url) {
    await deleteUploadedFiles([existing.url]);
  }

  const row = await prisma.siteResume.update({
    where: { id },
    data: {
      ...(data.label !== undefined ? { label: data.label } : {}),
      ...(data.url !== undefined ? { url: data.url } : {}),
      ...(data.fileName !== undefined ? { fileName: data.fileName } : {}),
    },
  });

  revalidateSiteResume();
  return toRecord(row);
}

/**
 * CV siler. Silinen CV varsayılansa en eski kalan CV varsayılan yapılır.
 * Dosya UploadThing'den silinir.
 */
export async function deleteSiteResume(id: string): Promise<boolean> {
  const existing = await prisma.siteResume.findUnique({ where: { id } });
  if (!existing) {
    return false;
  }

  await prisma.$transaction(async (tx) => {
    await tx.siteResume.delete({ where: { id } });

    if (existing.isDefault) {
      const next = await tx.siteResume.findFirst({
        orderBy: { createdAt: 'asc' },
      });
      if (next) {
        await tx.siteResume.update({
          where: { id: next.id },
          data: { isDefault: true },
        });
      }
    }
  });

  await deleteUploadedFiles([existing.url]);
  revalidateSiteResume();
  return true;
}

/** CV'lerden varsayılanı seçer. */
export async function setDefaultSiteResume(
  id: string
): Promise<SiteResumeRecord | null> {
  const existing = await prisma.siteResume.findUnique({ where: { id } });
  if (!existing) {
    return null;
  }

  await prisma.$transaction([
    prisma.siteResume.updateMany({
      where: { isDefault: true },
      data: { isDefault: false },
    }),
    prisma.siteResume.update({
      where: { id },
      data: { isDefault: true },
    }),
  ]);

  revalidateSiteResume();
  return toRecord(
    await prisma.siteResume.findUniqueOrThrow({ where: { id } })
  );
}
