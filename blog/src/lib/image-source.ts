import type { ImageLoaderProps } from 'next/image';

const UNSPLASH_ORIGIN = 'https://images.unsplash.com/';

export type ImageDelivery = 'static' | 'unsplash' | 'optimized';

/**
 * Vercel aylık görsel dönüştürme kotası dolunca yeni boyutlara 402 döner.
 * Unsplash kendi sunucusunda küçültür, yerel dosyalar zaten küçüktür;
 * kota yalnızca yüklenen görsellere kalır.
 */
export function getImageDelivery(src: string): ImageDelivery {
  if (src.startsWith('/')) return 'static';
  return src.startsWith(UNSPLASH_ORIGIN) ? 'unsplash' : 'optimized';
}

export function unsplashLoader({ src, width, quality }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set('auto', 'format');
  url.searchParams.set('w', String(width));
  url.searchParams.set('q', String(quality ?? 75));
  return url.toString();
}

export type ImageAttempt = { src: string; delivery: ImageDelivery };

/**
 * Sırayla denenecek adresler. Kota doluysa küçültülmüş hâl gelmez; başka
 * görsele geçmeden önce aynı görselin aslı denenir.
 */
export function listImageAttempts(sources: string[]): ImageAttempt[] {
  return sources.flatMap((src): ImageAttempt[] => {
    const delivery = getImageDelivery(src);
    return delivery === 'optimized'
      ? [
          { src, delivery },
          { src, delivery: 'static' },
        ]
      : [{ src, delivery }];
  });
}
