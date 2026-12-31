'use client';

import { createNavigation } from 'next-intl/navigation';
import { useState, type ComponentProps, type PointerEvent } from 'react';

import { routing } from '@/config';

const { Link: LocalizedLink } = createNavigation(routing);

/**
 * Next.js ekrandaki her bağlantının sayfasını önceden indirir; kart dolu
 * sayfalarda bu, ziyaretçi başına onlarca istek ve boşa giden Vercel kotası
 * demek. Burada indirme, imleç bağlantıya gelince ya da dokununca başlar.
 */
export function IntentLink({
  prefetch,
  onPointerEnter,
  ...props
}: ComponentProps<typeof LocalizedLink>) {
  const [isIntended, setIsIntended] = useState(false);

  return (
    <LocalizedLink
      {...props}
      prefetch={prefetch ?? (isIntended ? null : false)}
      onPointerEnter={(event: PointerEvent<HTMLAnchorElement>) => {
        setIsIntended(true);
        onPointerEnter?.(event);
      }}
    />
  );
}
