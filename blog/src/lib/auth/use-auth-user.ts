'use client';

import type { Session } from 'next-auth';
import { useSession } from 'next-auth/react';

type AuthUserState = {
  user: Session['user'] | undefined;
  status: 'authenticated' | 'unauthenticated' | 'loading';
};

export function useAuthUser(): AuthUserState {
  const { data, status } = useSession();
  return { user: data?.user, status };
}
