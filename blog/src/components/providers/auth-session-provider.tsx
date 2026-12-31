'use client';

import { useEffect, useRef } from 'react';
import { SessionProvider, useSession } from 'next-auth/react';

import { hasSessionHint } from '@/lib/auth/session-hint';

/**
 * Sayfalar önbellekten herkese aynı geldiği için oturum sunucuda okunmaz.
 * Giriş yapmamış ziyaretçi `null` ile başlar ve hiç istek atmaz.
 */
export function AuthSessionProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider
      session={null}
      refetchInterval={0}
      refetchOnWindowFocus={false}
      refetchWhenOffline={false}
    >
      <SessionLoader />
      {children}
    </SessionProvider>
  );
}

function SessionLoader() {
  const { update } = useSession();
  const requested = useRef(false);

  useEffect(() => {
    if (requested.current || !hasSessionHint(document.cookie)) return;
    requested.current = true;
    void update();
  }, [update]);

  return null;
}
