import CredentialsProvider from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import GitHub from 'next-auth/providers/github';
import { createLinkedInProvider } from '@/lib/oauth/linkedin-provider';
import NextAuth from 'next-auth';
import type { Account, Profile } from 'next-auth';
import { logger } from '@/lib/logger';
import {
  linkOAuthAccountToUser,
  syncOAuthUser,
} from '@/lib/oauth/sync-oauth-user';
import { clearLinkIntent, readLinkIntent } from '@/lib/oauth/link-intent';
import { getEnabledOAuthProviders } from '@/lib/oauth/config';
import { resolveVerifiedOAuthEmail } from '@/lib/oauth/verified-email';
import { normalizeEmail } from '@/lib/auth/normalize-email';
import { verifyGoogleIdToken } from '@/lib/google/verify-id-token';
import {
  getAuthSessionUserByEmail,
  getAuthSessionUserById,
  type AuthSessionUser,
} from '@/lib/auth/session-user';

export const runtime = 'nodejs';

function buildOAuthProviders() {
  const enabledOAuthProviders = getEnabledOAuthProviders();
  const providers = [];

  if (enabledOAuthProviders.google) {
    providers.push(
      Google({
        clientId: process.env.AUTH_GOOGLE_ID,
        clientSecret: process.env.AUTH_GOOGLE_SECRET,
        allowDangerousEmailAccountLinking: true,
      })
    );
  }

  if (enabledOAuthProviders.github) {
    providers.push(
      GitHub({
        clientId: process.env.AUTH_GITHUB_ID,
        clientSecret: process.env.AUTH_GITHUB_SECRET,
        allowDangerousEmailAccountLinking: true,
      })
    );
  }

  if (enabledOAuthProviders.linkedin) {
    providers.push(createLinkedInProvider());
  }

  return providers;
}

function isGoogleOneTapEnabledAtRuntime() {
  return getEnabledOAuthProviders().google;
}

function isOAuthProvider(provider?: string) {
  return (
    provider === 'google' ||
    provider === 'github' ||
    provider === 'linkedin' ||
    provider === 'google-one-tap'
  );
}

function getOAuthAccountFromSignIn(
  account: Account,
  profile?: Profile | null
): Parameters<typeof syncOAuthUser>[1] {
  const providerAccountId =
    account.providerAccountId ||
    (profile && 'sub' in profile && typeof profile.sub === 'string'
      ? profile.sub
      : undefined);

  if (!providerAccountId) {
    throw new Error('Missing OAuth provider account id');
  }

  return {
    type: account.type,
    provider: account.provider === 'google-one-tap' ? 'google' : account.provider,
    providerAccountId,
    refresh_token: account.refresh_token,
    access_token: account.access_token,
    expires_at: account.expires_at,
    token_type: account.token_type,
    scope: account.scope,
    id_token: account.id_token,
    session_state:
      typeof account.session_state === 'string' ? account.session_state : null,
  };
}

async function populateTokenFromUser(
  token: Record<string, unknown>,
  user: AuthSessionUser
) {
  token.id = user.id;
  token.email = user.email;
  token.name = user.name;
  token.phone = user.phone;
  token.address = user.address;
  token.website = user.website;
  token.image = user.image;
  token.bio = user.bio;
  token.role = user.role;
  token.accessRoleId = user.accessRoleId;
  token.accessRoleSlug = user.accessRoleSlug;
  token.accessRoleName = user.accessRoleName;
  token.permissions = user.permissions;
  token.createdAt = user.createdAt;
  token.updatedAt = user.updatedAt;
  token.deletedAt = user.deletedAt;
  token.hasPassword = user.hasPassword;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: {
    strategy: 'jwt',
    maxAge: 1 * 24 * 60 * 60,
  },

  pages: {
    signIn: '/auth/login',
    error: '/auth/login',
  },

  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,

  trustHost: true,

  providers: [
    ...buildOAuthProviders(),
    ...(isGoogleOneTapEnabledAtRuntime()
      ? [
          CredentialsProvider({
            id: 'google-one-tap',
            name: 'Google One Tap',
            credentials: {
              credential: { type: 'text' },
            },
            async authorize(credentials) {
              const googleClientId = process.env.AUTH_GOOGLE_ID;
              const credential = credentials?.credential;

              if (!googleClientId || typeof credential !== 'string') {
                return null;
              }

              try {
                const payload = await verifyGoogleIdToken(
                  credential,
                  googleClientId
                );

                if (!payload.email_verified) {
                  logger.warn('Google One Tap rejected: unverified email');
                  return null;
                }

                const user = await syncOAuthUser(
                  {
                    email: payload.email,
                    name: payload.name,
                    image: payload.picture,
                    emailVerified: new Date(),
                  },
                  {
                    type: 'oidc',
                    provider: 'google',
                    providerAccountId: payload.sub,
                    id_token: credential,
                  }
                );

                const sessionUser = await getAuthSessionUserById(user.id);
                return sessionUser;
              } catch (error) {
                logger.warn('Google One Tap verification failed', {
                  error:
                    error instanceof Error ? error.message : 'Unknown error',
                });
                return null;
              }
            },
          }),
        ]
      : []),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials, request) {
        const [
          { compare },
          { prisma },
          { getClientIp },
          { isLoginAttemptAllowed },
        ] = await Promise.all([
          import('bcryptjs'),
          import('./lib/prisma'),
          import('./lib/rate-limit'),
          import('./lib/auth/login-rate-limit'),
        ]);

        const { email, password } = credentials;
        const rawEmail = String(email).trim();
        const normalizedEmail = normalizeEmail(rawEmail);

        if (!(await isLoginAttemptAllowed(normalizedEmail, getClientIp(request)))) {
          logger.warn('Login rate limit exceeded');
          return null;
        }

        const select = { id: true, hashedPassword: true } as const;
        // İkinci sorgu, adresi harfleri eşitlenmeden kaydedilmiş eski hesaplar için.
        const user =
          (await prisma.user.findUnique({
            where: { email: normalizedEmail },
            select,
          })) ??
          (rawEmail === normalizedEmail
            ? null
            : await prisma.user.findUnique({
                where: { email: rawEmail },
                select,
              }));

        if (!user?.hashedPassword) {
          return null;
        }

        const passwordCorrect = await compare(
          (password as string) || '',
          user.hashedPassword
        );

        if (!passwordCorrect) {
          return null;
        }

        return getAuthSessionUserById(user.id);
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (!account) {
        return false;
      }

      if (
        account.provider === 'credentials' ||
        account.provider === 'google-one-tap'
      ) {
        return Boolean(user?.email);
      }

      if (!user.email) {
        logger.warn('OAuth sign-in rejected: missing email', {
          provider: account.provider,
        });
        return false;
      }

      try {
        const verifiedEmail = await resolveVerifiedOAuthEmail(
          account,
          profile,
          user.email
        );

        if (!verifiedEmail) {
          await clearLinkIntent();
          logger.warn('OAuth sign-in rejected: unverified email', {
            provider: account.provider,
          });
          return false;
        }

        const linkIntent = await readLinkIntent();
        const oauthAccount = getOAuthAccountFromSignIn(account, profile);

        if (linkIntent) {
          await linkOAuthAccountToUser(
            linkIntent.userId,
            {
              email: verifiedEmail,
              name: user.name,
              image: user.image,
              emailVerified: new Date(),
            },
            oauthAccount
          );
          await clearLinkIntent();
          return true;
        }

        await syncOAuthUser(
          {
            email: verifiedEmail,
            name: user.name,
            image: user.image,
            emailVerified: new Date(),
          },
          oauthAccount
        );
        return true;
      } catch (error) {
        await clearLinkIntent();
        logger.error('OAuth sign-in sync failed', {
          provider: account.provider,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
        return false;
      }
    },
    async jwt({ token, user, account }) {
      if (user && account && isOAuthProvider(account.provider)) {
        const dbUser = token.id
          ? await getAuthSessionUserById(token.id as string)
          : await getAuthSessionUserByEmail(normalizeEmail(user.email!));

        if (dbUser) {
          await populateTokenFromUser(token, dbUser);
        }
      } else if (user) {
        await populateTokenFromUser(token, user as AuthSessionUser);
      }

      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as 'USER' | 'ADMIN' | 'SUPER_ADMIN';
        session.user.accessRoleId = token.accessRoleId as string;
        session.user.accessRoleSlug = token.accessRoleSlug as string;
        session.user.accessRoleName = token.accessRoleName as string;
        session.user.permissions = (token.permissions as string[]) ?? [];
        session.user.phone = (token.phone as string | undefined) ?? '';
        session.user.address = (token.address as string | undefined) ?? '';
        session.user.website = token.website as string;
        session.user.image = token.image as string;
        session.user.bio = token.bio as string;
        session.user.createdAt = token.createdAt as Date;
        session.user.updatedAt = token.updatedAt as Date;
        session.user.deletedAt = token.deletedAt as Date;
        session.user.hasPassword = Boolean(token.hasPassword);
      }
      return session;
    },
  },
});
