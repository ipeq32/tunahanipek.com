import { unstable_cache } from 'next/cache';

import { logger } from '@/lib/logger';
import { loadPublicSnapshot } from '@/lib/public-snapshot/load';
import type { PublicSnapshot } from '@/lib/public-snapshot/types';

/** Her dağıtım kendi verisini okur; derleme eski dağıtımın önbelleğinden beslenmez. */
const DEPLOYMENT_SCOPE = process.env.VERCEL_DEPLOYMENT_ID ?? 'local';
const SNAPSHOT_PAGE_LIFETIME_SECONDS = 300;

const shortLivedMarker = unstable_cache(
  async () => true,
  ['short-lived-page', DEPLOYMENT_SCOPE],
  { revalidate: SNAPSHOT_PAGE_LIFETIME_SECONDS },
);

/**
 * Sayfalar içerik değişene kadar önbellekte kalır. Veritabanı yerine yedekten
 * üretilen sayfa kalıcı olmasın diye o sayfanın ömrü burada 5 dakikaya iner:
 * Next.js bir sayfada en kısa `revalidate` değerini uygular.
 */
export async function limitPageLifetime(): Promise<void> {
  await shortLivedMarker();
}

/** Sonucu etiketi düşene kadar saklar. Hata saklanmaz, çağırana iletilir. */
export function cachePublicQuery<Args extends unknown[], T>(
  key: string,
  tags: string[],
  query: (...args: Args) => Promise<T>,
): (...args: Args) => Promise<T> {
  return unstable_cache(query, [key, DEPLOYMENT_SCOPE], {
    tags,
    revalidate: false,
  });
}

/**
 * Her sayfada görünen yan veriler (diller, iletişim bilgisi, sloganlar) için:
 * veritabanı kapalıysa sayfa düşmez, yedekten ya da varsayılandan okunur.
 */
export function cachePublicQueryWithSnapshot<Args extends unknown[], T>(
  key: string,
  tags: string[],
  query: (...args: Args) => Promise<T>,
  fromSnapshot: (snapshot: PublicSnapshot | null, ...args: Args) => T,
): (...args: Args) => Promise<T> {
  const cached = cachePublicQuery(key, tags, query);

  return async (...args) => {
    try {
      return await cached(...args);
    } catch (error) {
      logger.error(`Public data query failed: ${key}`, {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      await limitPageLifetime();
      return fromSnapshot(await loadPublicSnapshot(), ...args);
    }
  };
}
