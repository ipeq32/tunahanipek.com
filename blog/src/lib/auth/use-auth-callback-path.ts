'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

import { resolveAuthCallbackPath } from '@/lib/auth/callback-path';

/**
 * Girişten sonra dönülecek adres. Sorgu parametreleri `useSearchParams` ile
 * okunmaz: o kanca, önbellekteki sayfada menünün sunucuda çizilmesini engeller.
 */
export function useAuthCallbackPath(): string {
  const pathname = usePathname();
  const [callbackPath, setCallbackPath] = useState('/');

  useEffect(() => {
    const { pathname: currentPath, search } = window.location;
    setCallbackPath(
      resolveAuthCallbackPath(
        new URLSearchParams(search).get('callback'),
        `${currentPath}${search}`,
      ),
    );
  }, [pathname]);

  return callbackPath;
}
