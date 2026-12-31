'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Suspense, useEffect, useState } from 'react';

import { subscribePendingNavigationStart } from '@/lib/navigation/pending-navigation';
import {
  isAuthPath,
  isInternalNavigationLink,
  isModifiedClick,
} from '@/lib/navigation/scroll-to-top';

/** Önbellekten anında açılan sayfalarda çubuk hiç görünmesin. */
const SHOW_DELAY_MS = 120;
const FAILSAFE_MS = 10_000;

/** Yeni sayfa gelene kadar tepede ince bir çubuk gösterir; eski sayfa kullanılabilir kalır. */
export function NavigationProgress() {
  return (
    <Suspense>
      <ProgressBar />
    </Suspense>
  );
}

function ProgressBar() {
  const t = useTranslations('A11y');
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, setPending] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => setPending(false), [pathname, searchParams]);

  useEffect(() => {
    const begin = () => setPending(true);
    const handleClick = (event: MouseEvent) => {
      if (isModifiedClick(event) || !(event.target instanceof Element)) return;

      const anchor = event.target.closest('a[href]');
      if (
        anchor instanceof HTMLAnchorElement &&
        isInternalNavigationLink(anchor) &&
        !isAuthPath(anchor.pathname)
      ) {
        begin();
      }
    };

    const unsubscribe = subscribePendingNavigationStart(begin);
    document.addEventListener('click', handleClick, true);
    return () => {
      unsubscribe();
      document.removeEventListener('click', handleClick, true);
    };
  }, []);

  useEffect(() => {
    if (!pending) {
      setVisible(false);
      return;
    }
    const showTimer = window.setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    const failsafeTimer = window.setTimeout(() => setPending(false), FAILSAFE_MS);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(failsafeTimer);
    };
  }, [pending]);

  if (!visible) return null;

  return (
    <div
      role="progressbar"
      aria-label={t('loading')}
      className="fixed inset-x-0 top-0 z-[120] h-0.5 origin-left animate-navigation-progress bg-gradient-to-r from-teal-500 to-cyan-400"
    />
  );
}
