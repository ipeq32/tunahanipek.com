import { describe, expect, it } from 'vitest';

import { resolveListingPath, stripListingSegment } from './listing-route';

const resolve = (url: string) => {
  const { pathname, searchParams } = new URL(url, 'https://x.test');
  return resolveListingPath(pathname, searchParams);
};

describe('resolveListingPath', () => {
  it.each([
    ['/tr/blog?page=2', '/tr/listing/blog'],
    ['/en/blog?limit=50', '/en/listing/blog'],
    ['/tr/blog?q=next', '/tr/listing/blog'],
    ['/tr/blog?category=Seyahat', '/tr/listing/blog'],
    ['/tr/project?page=2', '/tr/listing/project'],
    ['/en/blog/tag/next%20js?q=a', '/en/listing/blog/tag/next%20js'],
    ['/en/blog/category/Web?page=3', '/en/listing/blog/category/Web'],
  ])('%s → %s', (url, expected) => {
    expect(resolve(url)).toBe(expected);
  });

  it.each([
    '/tr/blog',
    '/tr/blog?page=1&limit=20',
    '/tr/blog?q=',
    '/tr/blog?utm_source=x',
    '/tr/blog/9b2f/edit?page=2',
    '/tr/blog/9b2f?page=2',
    '/tr/contact?page=2',
  ])('%s stays on the cached page', (url) => {
    expect(resolve(url)).toBeNull();
  });
});

describe('stripListingSegment', () => {
  it('restores the address the visitor sees', () => {
    expect(stripListingSegment('/listing/blog')).toBe('/blog');
    expect(stripListingSegment('/blog')).toBe('/blog');
  });
});
