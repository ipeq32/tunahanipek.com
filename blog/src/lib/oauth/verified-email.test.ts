import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveVerifiedOAuthEmail } from './verified-email';

function mockGitHub(emails: unknown, ok = true) {
  const fetchMock = vi.fn(async () => ({ ok, json: async () => emails }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('resolveVerifiedOAuthEmail', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('accepts OIDC emails only when the provider verified them', async () => {
    const google = { provider: 'google' };
    expect(
      await resolveVerifiedOAuthEmail(
        google,
        { email_verified: true },
        'Me@Example.com'
      )
    ).toBe('me@example.com');
    expect(
      await resolveVerifiedOAuthEmail(
        google,
        { email_verified: false },
        'me@example.com'
      )
    ).toBeNull();
    expect(
      await resolveVerifiedOAuthEmail(google, null, 'me@example.com')
    ).toBeNull();
  });

  it('checks GitHub emails with the API', async () => {
    const github = { provider: 'github', access_token: 'token' };
    mockGitHub([
      { email: 'ok@example.com', verified: true },
      { email: 'victim@example.com', verified: false },
    ]);

    expect(
      await resolveVerifiedOAuthEmail(github, {}, 'OK@example.com')
    ).toBe('ok@example.com');
    expect(
      await resolveVerifiedOAuthEmail(github, {}, 'victim@example.com')
    ).toBeNull();
  });

  it('rejects GitHub sign-in when the lookup fails', async () => {
    mockGitHub({ message: 'nope' }, false);
    expect(
      await resolveVerifiedOAuthEmail(
        { provider: 'github', access_token: 'token' },
        {},
        'ok@example.com'
      )
    ).toBeNull();
    expect(
      await resolveVerifiedOAuthEmail(
        { provider: 'github' },
        {},
        'ok@example.com'
      )
    ).toBeNull();
  });
});
