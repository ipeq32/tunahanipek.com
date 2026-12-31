import { beforeEach, describe, expect, it, vi } from 'vitest';

const { revalidatePathMock, revalidateTagMock } = vi.hoisted(() => ({
  revalidatePathMock: vi.fn(),
  revalidateTagMock: vi.fn(),
}));

vi.mock('next/cache', () => ({
  revalidatePath: revalidatePathMock,
  revalidateTag: revalidateTagMock,
}));

import {
  revalidateBlog,
  revalidateBlogAuthors,
  revalidateBlogComments,
  revalidateProject,
} from './revalidate-public';

const expiredTags = () => revalidateTagMock.mock.calls.map(([tag]) => tag);
const paths = () => revalidatePathMock.mock.calls.map(([path]) => path);

describe('revalidate-public', () => {
  beforeEach(() => {
    revalidatePathMock.mockClear();
    revalidateTagMock.mockClear();
  });

  it('refreshes every page that lists posts and the post itself', () => {
    revalidateBlog('post-1');

    expect(expiredTags()).toEqual([
      'published-blogs',
      'blog-tags',
      'blog-categories',
    ]);
    expect(paths()).toEqual(['/tr/blog/post-1', '/en/blog/post-1']);
  });

  it('expires tags immediately instead of serving stale content once more', () => {
    revalidateBlog('post-1');
    expect(revalidateTagMock.mock.calls[0]?.[1]).toEqual({ expire: 0 });
  });

  it('touches only the post page for a comment', () => {
    revalidateBlogComments('post-1');

    expect(expiredTags()).toEqual([]);
    expect(paths()).toEqual(['/tr/blog/post-1', '/en/blog/post-1']);
  });

  it('uses the route file path, not the translated Turkish address', () => {
    revalidateProject('proj-1');

    expect(expiredTags()).toEqual(['published-projects']);
    expect(paths()).toEqual(['/tr/project/proj-1', '/en/project/proj-1']);
  });

  it('refreshes all post pages when an author changes', () => {
    revalidateBlogAuthors();
    expect(revalidatePathMock).toHaveBeenCalledWith(
      '/[locale]/(main)/blog/[id]',
      'page',
    );
  });
});
