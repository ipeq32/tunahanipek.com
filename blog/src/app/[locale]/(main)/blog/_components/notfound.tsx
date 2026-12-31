import { getTranslations } from 'next-intl/server';

import { EmptyState } from '@/components/layout/empty-state';
import { DidYouKnow } from '@/components/ui/did-you-know';
import type { Locale } from '@/i18n/request';

export default async function NotfoundComponent({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'Blog.NotFound' });

  return (
    <EmptyState
      title={t('title')}
      description={t('description')}
      actionLabel={t('button')}
      actionHref="/blog"
    >
      <DidYouKnow locale={locale} variant="inline" className="mt-5 max-w-md" />
    </EmptyState>
  );
}
