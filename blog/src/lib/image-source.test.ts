import { describe, expect, it } from 'vitest';

import {
  getImageDelivery,
  listImageAttempts,
  unsplashLoader,
} from '@/lib/image-source';

describe('image source', () => {
  it('sends only uploaded images through the paid optimizer', () => {
    expect(getImageDelivery('/tunahanipek-studio.webp')).toBe('static');
    expect(getImageDelivery('https://images.unsplash.com/photo-1?w=1200')).toBe(
      'unsplash'
    );
    expect(getImageDelivery('https://app.ufs.sh/f/abc')).toBe('optimized');
    expect(
      getImageDelivery('https://images.unsplash.com.example.org/photo-1')
    ).toBe('optimized');
  });

  it('asks Unsplash for the needed width and keeps the crop', () => {
    const url = new URL(
      unsplashLoader({
        src: 'https://images.unsplash.com/photo-1?w=1200&fit=crop&q=80',
        width: 640,
      })
    );
    expect(url.pathname).toBe('/photo-1');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      w: '640',
      fit: 'crop',
      q: '75',
      auto: 'format',
    });
  });

  it('tries the original of an uploaded image once before the next source', () => {
    const upload = 'https://app.ufs.sh/f/abc';
    const photo = 'https://images.unsplash.com/photo-1';
    expect(listImageAttempts([photo, upload, '/cover.webp'])).toEqual([
      { src: photo, delivery: 'unsplash' },
      { src: upload, delivery: 'optimized' },
      { src: upload, delivery: 'static' },
      { src: '/cover.webp', delivery: 'static' },
    ]);
  });
});
