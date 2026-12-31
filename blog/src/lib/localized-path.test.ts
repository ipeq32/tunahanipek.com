import { describe, expect, it } from 'vitest';

import { getCanonicalPath, getLanguageAlternates } from '@/lib/localized-path';

describe('getCanonicalPath', () => {
  it('ana sayfayı sondaki eğik çizgi olmadan verir', () => {
    expect(getCanonicalPath('/', 'tr')).toBe('/tr');
    expect(getLanguageAlternates('/')).toEqual({ en: '/en', tr: '/tr' });
  });

  it('adresi dile göre çevirir', () => {
    expect(getCanonicalPath('/project', 'tr')).toBe('/tr/proje');
    expect(getCanonicalPath('/project', 'en')).toBe('/en/project');
  });
});
