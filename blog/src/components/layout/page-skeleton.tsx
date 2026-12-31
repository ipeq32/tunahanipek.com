'use client';

import { useTranslations } from 'next-intl';

import { Skeleton } from '@/components/ui/skeleton';

function SkeletonFrame({ children }: { children: React.ReactNode }) {
  const t = useTranslations('A11y');

  return (
    <div role="status">
      <span className="sr-only">{t('loading')}</span>
      <div aria-hidden>{children}</div>
    </div>
  );
}

/** Başlık + kart ızgarası: ana sayfa ve listeler. */
export function ListPageSkeleton() {
  return (
    <SkeletonFrame>
      <Skeleton className="mb-8 mt-6 h-44 rounded-2xl" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-border/60"
          >
            <Skeleton className="aspect-[16/10] rounded-none" />
            <div className="space-y-3 p-5">
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonFrame>
  );
}

/** Kapak + metin: yazı ve proje sayfaları. */
export function ArticlePageSkeleton() {
  return (
    <SkeletonFrame>
      <div className="mx-auto max-w-2xl space-y-4 pb-8 pt-6">
        <Skeleton className="mx-auto h-10 w-4/5" />
        <Skeleton className="mx-auto h-4 w-1/3" />
      </div>
      <Skeleton className="mb-10 aspect-[21/9] rounded-2xl" />
      <div className="space-y-3">
        {['w-full', 'w-11/12', 'w-full', 'w-4/5', 'w-2/3'].map((width, index) => (
          <Skeleton key={index} className={`h-4 ${width}`} />
        ))}
      </div>
    </SkeletonFrame>
  );
}

/** Başlık + satırlar: panel, ayarlar ve profil. */
export function PanelPageSkeleton() {
  return (
    <SkeletonFrame>
      <Skeleton className="mb-8 mt-6 h-32 rounded-2xl" />
      <div className="space-y-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-16 rounded-xl" />
        ))}
      </div>
    </SkeletonFrame>
  );
}
