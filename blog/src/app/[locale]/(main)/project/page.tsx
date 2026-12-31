import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { resolvePageLocale } from '@/i18n/page-locale';
import { DEFAULT_LISTING_QUERY } from '@/lib/listing-route';
import { buildPageMetadata } from '@/lib/page-metadata';

import { ProjectListView } from './_features/ProjectListView';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Pages.Project' });
  return buildPageMetadata({
    title: t('title'),
    description: t('description'),
    locale,
    route: '/project',
  });
}

/** `searchParams` okunmaz: diğer sayfaları `proxy`, `listing/project` sayfasına yollar. */
export default async function ProjectPage({ params }: Props) {
  const locale = await resolvePageLocale(params);
  return <ProjectListView locale={locale} query={DEFAULT_LISTING_QUERY} />;
}
