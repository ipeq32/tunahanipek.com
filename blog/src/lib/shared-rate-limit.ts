import 'server-only';

import { createHash } from 'node:crypto';
import { logger } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';

type RateLimitResult = { allowed: boolean; retryAfterMs: number };

function hashKey(key: string): string {
  return createHash('sha256').update(key).digest('hex');
}

/**
 * Bütün sunucuların paylaştığı sayaç (Postgres). Az çağrılan ama kötüye
 * kullanıma açık uçlar için: giriş, kayıt, şifre sıfırlama, iletişim formu.
 *
 * Önce süreç içi sayaca bakılır; orada dolmuşsa veritabanına hiç gidilmez.
 * Veritabanı kapalıysa süreç içi sayaç tek başına çalışmaya devam eder.
 */
export async function checkSharedRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const local = checkRateLimit(key, limit, windowMs);
  if (!local.allowed) return local;

  try {
    const now = new Date();
    const resetAt = new Date(now.getTime() + windowMs);
    const [row] = await prisma.$queryRaw<{ count: number; resetAt: Date }[]>`
      INSERT INTO "RateLimit" ("key", "count", "resetAt")
      VALUES (${hashKey(key)}, 1, ${resetAt})
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE
          WHEN "RateLimit"."resetAt" <= ${now} THEN 1
          ELSE "RateLimit"."count" + 1
        END,
        "resetAt" = CASE
          WHEN "RateLimit"."resetAt" <= ${now} THEN ${resetAt}
          ELSE "RateLimit"."resetAt"
        END
      RETURNING "count", "resetAt"
    `;

    if (!row || row.count <= limit) return local;

    return {
      allowed: false,
      retryAfterMs: Math.max(0, row.resetAt.getTime() - now.getTime()),
    };
  } catch (error) {
    logger.warn('Shared rate limit unavailable, using in-memory counter', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return local;
  }
}

export async function pruneExpiredRateLimits(): Promise<number> {
  const { count } = await prisma.rateLimit.deleteMany({
    where: { resetAt: { lt: new Date() } },
  });
  return count;
}
