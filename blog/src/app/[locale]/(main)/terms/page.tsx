import { LegalDocument } from '@/components/legal/legal-document';
import {
  TERMS_SECTION_ICONS,
  TERMS_SECTION_KEYS,
} from '@/components/legal/legal-section-config';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { resolvePageLocale } from '@/i18n/page-locale';
import { buildPageMetadata } from '@/lib/page-metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Legal.Terms' });
  return buildPageMetadata({
    title: t('title'),
    description: t('description'),
    locale,
    route: '/terms',
  });
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await resolvePageLocale(params);
  const [t, shared] = await Promise.all([
    getTranslations({ locale, namespace: 'Legal.Terms' }),
    getTranslations({ locale, namespace: 'Legal.Shared' }),
  ]);

  const sections = TERMS_SECTION_KEYS.map((key) => ({
    key,
    title: t(`sections.${key}.title`),
    body: t(`sections.${key}.body`),
    icon: TERMS_SECTION_ICONS[key],
  }));

  return (
    <LegalDocument
      variant="terms"
      title={t('title')}
      description={t('description')}
      badge={t('badge')}
      lastUpdatedLabel={shared('lastUpdatedLabel')}
      lastUpdated={t('lastUpdated')}
      tocTitle={shared('tocTitle')}
      sections={sections}
      questionsTitle={shared('questionsTitle')}
      questionsDescription={shared('questionsDescription')}
      contactCta={shared('contactCta')}
      relatedTitle={shared('relatedTitle')}
      relatedDescription={t('relatedDescription')}
      relatedHref="/privacy"
      relatedLabel={shared('privacyLink')}
    />
  );
}
