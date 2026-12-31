import { describe, expect, it } from 'vitest';

import { hasSessionCookie, hasSessionHint } from './session-hint';

describe('hasSessionCookie', () => {
  it.each([
    'authjs.session-token',
    '__Secure-authjs.session-token',
    '__Secure-authjs.session-token.0',
  ])('recognises %s', (name) => {
    expect(hasSessionCookie(['NEXT_LOCALE', name])).toBe(true);
  });

  it('ignores the cookies every visitor has', () => {
    expect(
      hasSessionCookie(['authjs.csrf-token', 'authjs.callback-url', 'NEXT_LOCALE']),
    ).toBe(false);
  });
});

describe('hasSessionHint', () => {
  it('reads the hint among other cookies', () => {
    expect(hasSessionHint('NEXT_LOCALE=tr; blog-session-hint=1')).toBe(true);
    expect(hasSessionHint('NEXT_LOCALE=tr')).toBe(false);
    expect(hasSessionHint('')).toBe(false);
  });
});
