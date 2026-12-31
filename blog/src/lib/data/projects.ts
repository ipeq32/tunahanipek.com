import { cache } from 'react';

import type { Prisma } from '@prisma/client';
import { cachePublicQuery, limitPageLifetime } from '@/lib/data/public-cache';
import { PUBLIC_CACHE_TAGS } from '@/lib/data/public-cache-tags';
import { prisma } from '@/lib/prisma';
import {
  mapProjectToDto,
  projectDetailInclude,
  projectListInclude,
  type ProjectDto,
} from '@/lib/project-mapper';
import { publishedTranslationFilter } from '@/lib/published-translation-query';
import { resolveLanguageCode } from '@/lib/languages';
import { isUuid } from '@/lib/uuid';
import {
  buildPaginatedResult,
  type PageSize,
  type PaginatedResult,
} from '@/lib/pagination';

export async function getPublishedProjects(
  localeInput?: string,
): Promise<ProjectDto[]> {
  const result = await getPublishedProjectsPaginated(localeInput ?? 'tr', 1, 100);
  return result.data;
}

const getCachedPublishedProjects = cachePublicQuery(
  'published-projects',
  [PUBLIC_CACHE_TAGS.projects],
  async (
    locale: string,
    page: number,
    limit: PageSize,
  ): Promise<PaginatedResult<ProjectDto>> => {
    const where = {
      deletedAt: null,
      translations: publishedTranslationFilter(locale),
    };

    const [total, projects] = await Promise.all([
      prisma.project.count({ where }),
      prisma.project.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ sortOrder: 'asc' }, { updatedAt: 'desc' }],
        include: projectListInclude,
      }),
    ]);

    return buildPaginatedResult(
      projects.map((project) => mapProjectToDto(project, locale)),
      page,
      limit,
      total,
    );
  },
);

export async function getPublishedProjectsPaginated(
  localeInput: string,
  page: number,
  limit: PageSize,
): Promise<PaginatedResult<ProjectDto>> {
  const locale = await resolveLanguageCode(localeInput);
  const result = await getCachedPublishedProjects(locale, page, limit);

  return {
    ...result,
    // Önbellek JSON tutar; tarihler metin olarak döner.
    data: result.data.map((project) => ({
      ...project,
      createdAt: new Date(project.createdAt),
      updatedAt: new Date(project.updatedAt),
    })),
  };
}

async function fetchPublishedProjectById(
  id: string,
  localeInput?: string,
): Promise<ProjectDto | null> {
  if (!isUuid(id)) return null;
  const locale = await resolveLanguageCode(localeInput);

  try {
    const project = await prisma.project.findFirst({
      where: {
        id,
        deletedAt: null,
        translations: publishedTranslationFilter(locale),
      },
      include: projectDetailInclude,
    });

    return project ? mapProjectToDto(project, locale) : null;
  } catch (error) {
    const { loadPublicSnapshot } = await import('@/lib/public-snapshot/load');
    const { queryPublishedProjectByIdFromSnapshot } = await import(
      '@/lib/public-snapshot/query'
    );
    await limitPageLifetime();
    const snapshot = await loadPublicSnapshot();
    const project =
      snapshot && queryPublishedProjectByIdFromSnapshot(snapshot, id, locale);
    // Yedekte olmaması projenin silindiğini göstermez; 404 önbelleğe girmesin.
    if (!project) throw error;
    return project;
  }
}

/** Derlemede önceden üretilecek projeler. */
export async function getPublishedProjectIds(): Promise<string[]> {
  const projects = await prisma.project.findMany({
    where: { deletedAt: null, translations: { some: { published: true } } },
    select: { id: true },
    orderBy: { sortOrder: 'asc' },
  });
  return projects.map((project) => project.id);
}

/** Metadata + sayfa dedupe için request-scoped cache. */
export const getPublishedProjectById = cache(fetchPublishedProjectById);

export async function getAdminProjects(
  localeInput?: string,
): Promise<ProjectDto[]> {
  const result = await getAdminProjectsPaginated(localeInput ?? 'tr', 1, 100);
  return result.data;
}

type AdminProjectFilters = {
  search?: string;
  status?: 'all' | 'published' | 'drafts';
};

function buildAdminProjectWhere(
  locale: string,
  filters: AdminProjectFilters = {}
): Prisma.ProjectWhereInput {
  const search = filters.search?.trim();
  const conditions: Prisma.ProjectWhereInput[] = [{ deletedAt: null }];

  if (filters.status === 'published') {
    conditions.push({
      translations: {
        some: {
          published: true,
        },
      },
    });
  }

  if (filters.status === 'drafts') {
    conditions.push({
      NOT: {
        translations: {
          some: {
            published: true,
          },
        },
      },
    });
  }

  if (search) {
    conditions.push({
      translations: {
        some: {
          language: { code: locale },
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        },
      },
    });
  }

  return { AND: conditions };
}

export type AdminProjectStats = {
  total: number;
  published: number;
  drafts: number;
};

export async function getAdminProjectStats(): Promise<AdminProjectStats> {
  const baseWhere = { deletedAt: null };

  const [total, published] = await Promise.all([
    prisma.project.count({ where: baseWhere }),
    prisma.project.count({
      where: {
        ...baseWhere,
        translations: {
          some: {
            published: true,
          },
        },
      },
    }),
  ]);

  return {
    total,
    published,
    drafts: total - published,
  };
}

export async function getAdminProjectsPaginated(
  localeInput: string,
  page: number,
  limit: PageSize,
  filters: AdminProjectFilters = {}
): Promise<PaginatedResult<ProjectDto> & { stats: AdminProjectStats }> {
  const locale = await resolveLanguageCode(localeInput);
  const skip = (page - 1) * limit;
  const where = buildAdminProjectWhere(locale, filters);

  const [total, projects, stats] = await Promise.all([
    prisma.project.count({ where }),
    prisma.project.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ sortOrder: 'asc' }, { updatedAt: 'desc' }],
      include: projectDetailInclude,
    }),
    getAdminProjectStats(),
  ]);

  return {
    ...buildPaginatedResult(
      projects.map((project) =>
        mapProjectToDto(project, locale, { includeAllTranslations: true })
      ),
      page,
      limit,
      total
    ),
    stats,
  };
}

export async function getAdminProjectById(
  id: string,
  localeInput?: string,
): Promise<ProjectDto | null> {
  const locale = await resolveLanguageCode(localeInput);

  const project = await prisma.project.findFirst({
    where: { id, deletedAt: null },
    include: projectDetailInclude,
  });

  return project
    ? mapProjectToDto(project, locale, { includeAllTranslations: true })
    : null;
}

export async function getAllAdminProjectsForSort(
  localeInput: string,
): Promise<ProjectDto[]> {
  const locale = await resolveLanguageCode(localeInput);

  const projects = await prisma.project.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: 'asc' }, { updatedAt: 'desc' }],
    include: projectDetailInclude,
  });

  return projects.map((project) =>
    mapProjectToDto(project, locale, { includeAllTranslations: true }),
  );
}

export async function reorderAdminProjects(orderedIds: string[]): Promise<void> {
  const uniqueIds = new Set(orderedIds);
  if (uniqueIds.size !== orderedIds.length) {
    throw new Error('Duplicate project ids');
  }

  const existing = await prisma.project.findMany({
    where: { deletedAt: null, id: { in: orderedIds } },
    select: { id: true },
  });

  if (existing.length !== orderedIds.length) {
    throw new Error('Invalid project ids');
  }

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.project.update({
        where: { id },
        data: { sortOrder: index },
      }),
    ),
  );
}
