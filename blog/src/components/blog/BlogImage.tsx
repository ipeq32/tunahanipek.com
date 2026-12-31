'use client';

import { resolveBlogImageCandidates } from '@/lib/blog-image';
import { listImageAttempts, unsplashLoader } from '@/lib/image-source';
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
  const attempts = useMemo(
    () => listImageAttempts(resolveBlogImageCandidates(src, fallbackSrc)),
    [src, fallbackSrc]
  );
  const [attemptIndex, setAttemptIndex] = useState(0);

  useEffect(() => {
    setAttemptIndex(0);
  }, [attempts]);

  const current = attempts[Math.min(attemptIndex, attempts.length - 1)];

  const resolvedSizes = sizes ?? (fill ? DEFAULT_FILL_SIZES : undefined);

  return (
    <Image
      {...props}
      fill={fill}
      sizes={resolvedSizes}
      src={current.src}
      alt={alt}
      loader={current.delivery === 'unsplash' ? unsplashLoader : undefined}
      unoptimized={current.delivery === 'static'}
      onError={() => {
        setAttemptIndex((index) => Math.min(index + 1, attempts.length - 1));
      }}
    />
  );
}
