import { EmptyState } from '@/components/layout/empty-state';
import { getTranslations } from 'next-intl/server';
import { DatabaseZap } from 'lucide-react';
import type { Locale } from '@/i18n/request';

export async function ContentUnavailableNotice({
  locale,
}: {
  locale: Locale;
}) {
  const t = await getTranslations({
    locale,
    namespace: 'Service.Unavailable',
  });

  return (
    <div className="mt-8">
      <EmptyState
        title={t('title')}
        description={t('description')}
        icon={DatabaseZap}
      />
    </div>
  );
}
