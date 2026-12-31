import { isBuildPhase } from '@/lib/build-phase';
import { limitPageLifetime } from '@/lib/data/public-cache';
import { logger } from '@/lib/logger';
import { loadPublicSnapshot } from '@/lib/public-snapshot/load';
import type { PublicSnapshot } from '@/lib/public-snapshot/types';

export type PublicDataResult<T> = {
  value: T;
  /** true ise ne veritabanı ne de yedek okunabildi; `value` boş varsayılandır. */
  unavailable: boolean;
};

type FallbackOptions<T> = {
  /** Veritabanı kapalıyken son yedekten değer üretir; null dönerse yedek yok sayılır. */
  fromSnapshot?: (snapshot: PublicSnapshot) => T | null | undefined;
};

/**
 * Sayfanın ana içeriğini okur. Veritabanı kapalıysa sırasıyla: son yedek
 * (sayfa 5 dakikada bir yeniden denenir), derlemede boş içerik, çalışırken hata.
 * Hata fırlatmak bilinçli: Next.js o zaman son sağlam sayfayı sunmaya devam eder.
 */
export async function withPublicDataFallback<T>(
  label: string,
  query: () => Promise<T>,
  fallback: T,
  options?: FallbackOptions<T>,
): Promise<PublicDataResult<T>> {
  try {
    return { value: await query(), unavailable: false };
  } catch (error) {
    logger.error(`Public data query failed: ${label}`, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    await limitPageLifetime();

    const snapshot = options?.fromSnapshot ? await loadPublicSnapshot() : null;
    const fromSnapshot = snapshot && options?.fromSnapshot?.(snapshot);
    if (fromSnapshot !== null && fromSnapshot !== undefined) {
      logger.info(`Serving ${label} from public snapshot`);
      return { value: fromSnapshot, unavailable: false };
    }

    if (!isBuildPhase()) throw error;
    return { value: fallback, unavailable: true };
  }
}
