import type { Account, Profile } from 'next-auth';
import { normalizeEmail } from '@/lib/auth/normalize-email';
import { logger } from '@/lib/logger';

const GITHUB_EMAILS_URL = 'https://api.github.com/user/emails';
const GITHUB_TIMEOUT_MS = 5_000;

type GitHubEmail = { email?: unknown; verified?: unknown };

async function isGitHubEmailVerified(
  accessToken: string | null | undefined,
  email: string
): Promise<boolean> {
  if (!accessToken) return false;

  try {
    const response = await fetch(GITHUB_EMAILS_URL, {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${accessToken}`,
        'User-Agent': 'next-auth',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
    });

    if (!response.ok) return false;

    const emails: unknown = await response.json();
    return (
      Array.isArray(emails) &&
      (emails as GitHubEmail[]).some(
        (item) =>
          typeof item.email === 'string' &&
          normalizeEmail(item.email) === email &&
          item.verified === true
      )
    );
  } catch (error) {
    logger.warn('GitHub email verification lookup failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return false;
  }
}

/**
 * Hesaplar e-postaya göre eşleştirildiği için sağlayıcının adresi doğrulamış
 * olması şarttır. Doğrulanmamışsa `null` döner ve giriş reddedilir.
 */
export async function resolveVerifiedOAuthEmail(
  account: Pick<Account, 'provider' | 'access_token'>,
  profile: Profile | null | undefined,
  rawEmail: string
): Promise<string | null> {
  const email = normalizeEmail(rawEmail);

  if (account.provider === 'github') {
    return (await isGitHubEmailVerified(account.access_token, email))
      ? email
      : null;
  }

  // Google ve LinkedIn (OIDC) `email_verified` alanını gönderir.
  const verified: unknown = profile?.email_verified;
  return verified === true || verified === 'true' ? email : null;
}
