import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { JsonLd } from '@/components/json-ld';
import { ContentUnavailableNotice } from '@/components/layout/content-unavailable-notice';
import { DidYouKnow } from '@/components/ui/did-you-know';
import { resolvePageLocale } from '@/i18n/page-locale';
import { getBlogTopics } from '@/lib/blog-taxonomy';
import { getPublishedBlogs } from '@/lib/data/blogs';
import { getPublishedProjects } from '@/lib/data/projects';
import { withPublicDataFallback } from '@/lib/data/with-public-data-fallback';
import { buildPersonJsonLd, buildWebSiteJsonLd } from '@/lib/json-ld';
import { buildPageMetadata } from '@/lib/page-metadata';
import {
  queryPublishedBlogsFromSnapshot,
  queryPublishedProjectsFromSnapshot,
} from '@/lib/public-snapshot/query';
import { getSiteOwner } from '@/lib/site-owner';

import { HomeCareer } from './_home/HomeCareer';
import { HomeContact } from './_home/HomeContact';
import { HomeHero } from './_home/HomeHero';
import { HomePosts } from './_home/HomePosts';
import { HomeProjects } from './_home/HomeProjects';
import { HomeTopics } from './_home/HomeTopics';

/** Girişteki son yazı + bir büyük ve beş küçük yazı. */
const POST_COUNT = 7;
const PROJECT_COUNT = 6;

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'HomePage' });
  const base = buildPageMetadata({
    title: t('title'),
    description: t('description'),
    locale,
    route: '/',
  });
  return { ...base, title: { absolute: t('title') } };
}

export default async function HomePage({ params }: PageProps) {
  const locale = await resolvePageLocale(params);

  const [blogsResult, projectsResult, topics, siteOwner] = await Promise.all([
    withPublicDataFallback(
      'home.recentBlogs',
      () => getPublishedBlogs(1, POST_COUNT, { locale }),
      { data: [], total: 0, page: 1, limit: POST_COUNT },
      {
        fromSnapshot: (snapshot) =>
          queryPublishedBlogsFromSnapshot(snapshot, 1, POST_COUNT, { locale }),
      },
    ),
    withPublicDataFallback(
      'home.projects',
      () => getPublishedProjects(locale),
      [],
      {
        fromSnapshot: (snapshot) =>
          queryPublishedProjectsFromSnapshot(snapshot, locale),
      },
    ),
    getBlogTopics(locale),
    getSiteOwner(),
  ]);

  const [latestPost, ...posts] = blogsResult.value.data;
  const projects = projectsResult.value;

  return (
    <>
      <JsonLd data={buildWebSiteJsonLd(locale)} />
      <JsonLd data={buildPersonJsonLd(siteOwner)} />
      <div className="space-y-14 py-4 md:space-y-20 md:py-6">
        {blogsResult.unavailable || projectsResult.unavailable ? (
          <ContentUnavailableNotice locale={locale} />
        ) : null}
        <HomeHero
          locale={locale}
          latestPost={latestPost}
          stats={{
            posts: blogsResult.value.total,
            projects: projects.length,
            topics: topics.length,
          }}
        />
        <HomePosts locale={locale} posts={posts} />
        <HomeTopics locale={locale} topics={topics} />
        <HomeProjects
          locale={locale}
          projects={projects.slice(0, PROJECT_COUNT)}
        />
        <HomeCareer locale={locale} />
        <DidYouKnow locale={locale} size="lg" />
        <HomeContact locale={locale} owner={siteOwner} />
      </div>
    </>
  );
}
