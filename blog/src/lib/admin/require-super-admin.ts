import type { Session } from 'next-auth';
import { auth } from '@/auth';
import { isPrimarySuperAdminUser } from '@/lib/admin/users/primary-super-admin';

export async function requireSuperAdminSession(): Promise<Session | null> {
  const session = await auth();

  if (!session?.user?.id || !isPrimarySuperAdminUser(session.user)) {
    return null;
  }

  return session;
}
