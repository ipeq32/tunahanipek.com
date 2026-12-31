'use client';

import { useTranslations } from 'next-intl';

import { BrandLoader } from '@/components/loading/brand-loader';

export default function Loading() {
  const t = useTranslations('A11y');

  return (
    <div className="flex min-h-[12rem] w-full flex-col items-center justify-center py-8">
      <BrandLoader
        ariaLabel={t('loading')}
        loop
        logoClassName="h-24 w-24 sm:h-28 sm:w-28"
      />
    </div>
  );
}
