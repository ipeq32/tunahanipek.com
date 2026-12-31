import BlogImage from '@/components/blog/BlogImage';
import RichContentView from '@/components/content/RichContentView';
import ProjectCard from '@/components/project/ProjectCard';
import ProjectGallery from '@/components/project/ProjectGallery';
import ProjectTechnologies from '@/components/project/ProjectTechnologies';
import { LocaleFallbackBanner } from '@/components/locale-fallback-banner';
import { Link } from '@/navigation';
import {
  getPublishedProjectById,
  getPublishedProjectIds,
  getPublishedProjects,
} from '@/lib/data/projects';
import { withPublicDataFallback } from '@/lib/data/with-public-data-fallback';
import { resolvePageLocale } from '@/i18n/page-locale';
import { parseLocale } from '@/i18n/request';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/json-ld';
import { buildCreativeWorkJsonLd } from '@/lib/json-ld';
import { parseProjectContent } from '@/lib/project-content';
import { queryPublishedProjectsFromSnapshot } from '@/lib/public-snapshot/query';
import {
  getCanonicalPath,
  getLanguageAlternates,
  getLocalizedPathname,
} from '@/lib/localized-path';
import NextLink from 'next/link';
import { ArrowLeft, ArrowUpRight, ExternalLink } from 'lucide-react';

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateStaticParams() {
  const { value: ids } = await withPublicDataFallback(
    'project.ids',
    getPublishedProjectIds,
    [],
    { fromSnapshot: ({ projects }) => projects.map(({ id }) => id) },
  );
  return ids.map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, locale: localeParam } = await params;
  const locale = parseLocale(localeParam);
  const [project, t] = await Promise.all([
    getPublishedProjectById(id, locale),
    getTranslations({ locale, namespace: 'Pages.Project' }),
  ]);

  if (!project) {
    return { title: t('notFoundTitle') };
  }

  const { summary } = parseProjectContent(project.description);
  const images = [
    ...(project.image ? [project.image] : []),
    ...(project.gallery ?? []).filter((item) => item !== project.image),
  ];
  const canonical = getCanonicalPath('/project/[id]', locale, { '[id]': id });
  const languages = getLanguageAlternates(
    '/project/[id]',
    { '[id]': id },
    project.availableLocales,
  );

  return {
    title: project.title,
    description: summary,
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      title: project.title,
      description: summary,
      type: 'article',
      locale,
      url: canonical,
      images,
    },
    twitter: {
      card: project.image ? 'summary_large_image' : 'summary',
      title: project.title,
      description: summary,
      images,
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { id } = await params;
  const locale = await resolvePageLocale(params);
  const [project, t] = await Promise.all([
    getPublishedProjectById(id, locale),
    getTranslations({ locale, namespace: 'Pages.Project' }),
  ]);

  if (!project) {
    notFound();
  }

  const projectPath = getLocalizedPathname('/project/[id]', locale, {
    '[id]': id,
  });
  const { summary, lead, body, technologies } = parseProjectContent(
    project.description,
  );
  const { value: allProjects } = await withPublicDataFallback(
    'project.others',
    () => getPublishedProjects(locale),
    [],
    {
      fromSnapshot: (snapshot) =>
        queryPublishedProjectsFromSnapshot(snapshot, locale),
    },
  );
  const position = allProjects.findIndex((item) => item.id === id);
  const otherProjects = [
    ...allProjects.slice(position + 1),
    ...allProjects.slice(0, Math.max(position, 0)),
  ].slice(0, 3);

  return (
    <article key={`${locale}-${id}`} className="min-w-0 w-full max-w-full">
      <JsonLd
        data={buildCreativeWorkJsonLd({
          locale,
          path: projectPath,
          title: project.title,
          description: summary,
          image: project.image,
          url: project.url,
        })}
      />

      <Link
        href="/project"
        className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/60 px-4 py-2 text-sm font-medium text-muted-foreground backdrop-blur-sm transition-colors hover:border-teal-500/30 hover:text-teal-600 dark:hover:text-teal-400"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {t('back')}
      </Link>

      {project.isLocaleFallback && (
        <LocaleFallbackBanner
          contentLocale={project.locale}
          namespace="Pages.Project.LocaleFallback"
          className="mb-6"
        />
      )}

      <header className="overflow-hidden rounded-2xl border border-border/60 bg-card/80 shadow-sm backdrop-blur-sm">
        {project.image && (
          <div className="relative aspect-[2/1] w-full overflow-hidden border-b border-border/60 sm:aspect-[21/9] sm:max-h-96">
            <BlogImage
              src={project.image}
              alt={project.title}
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 768px) 100vw, 1280px"
              className="object-cover object-top sm:object-center"
            />
          </div>
        )}

        <div className="flex flex-col gap-5 p-5 sm:p-7 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="min-w-0 space-y-4">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
              {project.title}
            </h1>
            {lead && (
              <p className="max-w-3xl text-base leading-relaxed sm:text-lg">
                {lead}
              </p>
            )}
            <ProjectTechnologies
              technologies={technologies}
              label={t('technologies')}
            />
          </div>
          {project.url && (
            <NextLink
              href={project.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600"
            >
              {t('visitSite')}
              <ExternalLink className="h-4 w-4" aria-hidden />
            </NextLink>
          )}
        </div>
      </header>

      {body && (
        <section className="mt-8 rounded-2xl border border-border/60 bg-card/50 p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </span>
            <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
              {t('aboutTitle')}
            </h2>
          </div>
          <RichContentView html={body} />
        </section>
      )}

      <ProjectGallery images={project.gallery ?? []} title={project.title} />

      {otherProjects.length > 0 && (
        <section className="mt-12 space-y-5">
          <h2 className="text-xl font-semibold tracking-tight">
            {t('otherProjects')}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {otherProjects.map((item) => (
              <ProjectCard
                key={item.id}
                project={item}
                visitLabel={t('visit')}
                technologiesLabel={t('technologies')}
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
