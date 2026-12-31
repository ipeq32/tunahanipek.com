import 'server-only';

import { checkSharedRateLimit } from '@/lib/shared-rate-limit';

const WINDOW_MS = 15 * 60 * 1000;

/**
 * Dar sınır adres + IP çiftine uygulanır; böylece başkası yanlış şifre deneyerek
 * hesap sahibini kilitleyemez. Diğer iki sınır, çok adres deneyen tek IP'yi ve
 * tek adrese çok IP'den yapılan denemeleri yakalar.
 */
export async function isLoginAttemptAllowed(
  email: string,
  ip: string
): Promise<boolean> {
  const results = await Promise.all([
    checkSharedRateLimit(`login:${email}:${ip}`, 5, WINDOW_MS),
    checkSharedRateLimit(`login-ip:${ip}`, 30, WINDOW_MS),
    checkSharedRateLimit(`login-email:${email}`, 50, WINDOW_MS),
  ]);

  return results.every((result) => result.allowed);
}
