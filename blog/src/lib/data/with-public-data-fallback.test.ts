import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/logger', () => ({
  logger: {
    error: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
  },
}));

vi.mock('@/lib/public-snapshot/load', () => ({
  loadPublicSnapshot: vi.fn(),
}));

vi.mock('@/lib/build-phase', () => ({ isBuildPhase: vi.fn() }));
vi.mock('@/lib/data/public-cache', () => ({
  limitPageLifetime: vi.fn(),
}));

import { isBuildPhase } from '@/lib/build-phase';
import { limitPageLifetime } from '@/lib/data/public-cache';
import { withPublicDataFallback } from '@/lib/data/with-public-data-fallback';
import { logger } from '@/lib/logger';
import { loadPublicSnapshot } from '@/lib/public-snapshot/load';
import type { PublicSnapshot } from '@/lib/public-snapshot/types';

const emptySnapshot: PublicSnapshot = {
  version: 1,
  createdAt: '2026-08-07T00:00:00.000Z',
  languages: [],
  categories: [],
  tags: [],
  blogs: [],
  projects: [],
  siteOwner: null,
  siteResume: null,
  siteSnippets: [],
};

const dbDown = async (): Promise<number[]> => {
  throw new Error('db down');
};

describe('withPublicDataFallback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(isBuildPhase).mockReturnValue(false);
    vi.mocked(loadPublicSnapshot).mockResolvedValue(null);
  });

  it('returns the query value and keeps the page cached', async () => {
    const result = await withPublicDataFallback('ok', async () => [1, 2], []);

    expect(result).toEqual({ value: [1, 2], unavailable: false });
    expect(limitPageLifetime).not.toHaveBeenCalled();
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('serves the snapshot on a short-lived page when the database is down', async () => {
    vi.mocked(loadPublicSnapshot).mockResolvedValue(emptySnapshot);

    const result = await withPublicDataFallback('snap', dbDown, [], {
      fromSnapshot: () => [9, 8],
    });

    expect(result).toEqual({ value: [9, 8], unavailable: false });
    expect(limitPageLifetime).toHaveBeenCalled();
  });

  it('throws at runtime without a snapshot so the last good page stays', async () => {
    await expect(
      withPublicDataFallback('fail', dbDown, [], { fromSnapshot: () => [1] }),
    ).rejects.toThrow('db down');
  });

  it('builds with empty content when neither source is available', async () => {
    vi.mocked(isBuildPhase).mockReturnValue(true);

    const result = await withPublicDataFallback('build', dbDown, []);

    expect(result).toEqual({ value: [], unavailable: true });
  });
});
