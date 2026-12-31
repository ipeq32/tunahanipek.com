import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { resolvePageLocale } from '@/i18n/page-locale';
import { DEFAULT_LISTING_QUERY } from '@/lib/listing-route';
import { buildPageMetadata } from '@/lib/page-metadata';

import { BlogListView } from './_features/BlogListView';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Blog' });
  return buildPageMetadata({
    title: t('title'),
    description: t('description'),
    locale,
    route: '/blog',
  });
}

/** `searchParams` okunmaz: filtreli adresleri `proxy`, `listing/blog` sayfasına yollar. */
export default async function BlogPage({ params }: Props) {
  const locale = await resolvePageLocale(params);
  return <BlogListView locale={locale} query={DEFAULT_LISTING_QUERY} />;
}
