'use client';

import {
  BLOG_IMAGE_FALLBACK,
  resolveBlogImageCandidates,
} from '@/lib/blog-image';
import { getImageDelivery, unsplashLoader } from '@/lib/image-source';
import Image, { type ImageProps } from 'next/image';
import { useEffect, useMemo, useState } from 'react';

const DEFAULT_FILL_SIZES =
  '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw';

type BlogImageProps = Omit<ImageProps, 'src' | 'onError'> & {
  src?: string | null;
  /** Liste küçük görseli yüklenemezse denenecek tam kapak URL'si */
  fallbackSrc?: string | null;
};

export default function BlogImage({
  src,
  fallbackSrc,
  alt,
  sizes,
  fill,
  ...props
}: BlogImageProps) {
  const candidates = useMemo(
    () => resolveBlogImageCandidates(src, fallbackSrc),
    [src, fallbackSrc],
  );
  const [candidateIndex, setCandidateIndex] = useState(0);
  const [useOriginal, setUseOriginal] = useState(false);

  useEffect(() => {
    setCandidateIndex(0);
    setUseOriginal(false);
  }, [candidates]);

  const currentSrc =
    candidates[Math.min(candidateIndex, candidates.length - 1)] ??
    BLOG_IMAGE_FALLBACK;

  const delivery = getImageDelivery(currentSrc);

  const resolvedSizes = sizes ?? (fill ? DEFAULT_FILL_SIZES : undefined);

  return (
    <Image
      {...props}
      fill={fill}
      sizes={resolvedSizes}
      src={currentSrc}
      alt={alt}
      loader={delivery === 'unsplash' ? unsplashLoader : undefined}
      unoptimized={delivery === 'static' || useOriginal}
      onError={() => {
        // Kota doluysa küçültülmüş hâli gelmez; başka görsele geçmeden aslını dene.
        if (delivery === 'optimized' && !useOriginal) {
          setUseOriginal(true);
          return;
        }
        setUseOriginal(false);
        setCandidateIndex((index) =>
          index < candidates.length - 1 ? index + 1 : index,
        );
      }}
    />
  );
}
