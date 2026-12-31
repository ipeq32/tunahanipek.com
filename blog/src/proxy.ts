import { NextRequest, NextResponse } from 'next/server';
import { defaultLocale, locales, pathnames, routing } from './config';
import { auth } from '@/auth';
import { isValidAuthCallbackPath } from '@/lib/auth/callback-path';
import { hasSessionCookie, SESSION_HINT_COOKIE } from '@/lib/auth/session-hint';
import { canAccessAdminPanel } from '@/lib/auth-roles';
import { isPrimarySuperAdmin } from '@/lib/admin/users/primary-super-admin';
import {
  adminPages,
  authPages,
  protectedPages,
  superAdminPages,
  testPagesRegex,
} from '@/lib/route-access';
import { resolveListingPath } from '@/lib/listing-route';
import createIntlMiddleware from 'next-intl/middleware';

type AppLocale = (typeof locales)[number];

function resolveLocaleFromPathname(pathname: string): AppLocale {
  const segment = pathname.split('/').filter(Boolean)[0];
  if (segment && (locales as readonly string[]).includes(segment)) {
    return segment as AppLocale;
  }
  return defaultLocale;
}

function localizePath(
  internalPath: keyof typeof pathnames,
  locale: AppLocale
): string {
  const route = pathnames[internalPath];
  if (typeof route === 'string') {
    return `/${locale}${route}`;
  }
  return `/${locale}${route[locale]}`;
}

const intlMiddleware = createIntlMiddleware(routing);

const handleAuth = async (
  req: NextRequest,
  isAuthPage: boolean,
  isProtectedPage: boolean,
  isAdminPage: boolean,
  isSuperAdminPage: boolean
) => {
  const session = await auth();
  const isAuth = !!session?.user;

  if (!isAuth && (isProtectedPage || isAdminPage)) {
    let from = req.nextUrl.pathname;
    if (req.nextUrl.search) {
      from += req.nextUrl.search;
    }

    const locale = resolveLocaleFromPathname(req.nextUrl.pathname);
    const loginUrl = new URL(localizePath('/auth/login', locale), req.url);
    loginUrl.searchParams.set('callback', from);

    return NextResponse.redirect(loginUrl);
  }

  if (
    isAuth &&
    isAdminPage &&
    !canAccessAdminPanel(session?.user?.permissions, session?.user?.email)
  ) {
    return NextResponse.redirect(new URL('/', req.nextUrl));
  }

  if (
    isAuth &&
    isSuperAdminPage &&
    !isPrimarySuperAdmin(session?.user?.email)
  ) {
    return NextResponse.redirect(new URL('/', req.nextUrl));
  }

  if (isAuth && isAuthPage) {
    const oauthError = req.nextUrl.searchParams.get('error');
    if (oauthError) {
      const callback = req.nextUrl.searchParams.get('callbackUrl');
      const target = isValidAuthCallbackPath(callback) ? callback : '/setting';
      const redirectUrl = new URL(target, req.nextUrl);
      redirectUrl.searchParams.set('oauthError', oauthError);
      return NextResponse.redirect(redirectUrl);
    }

    return NextResponse.redirect(new URL('/', req.nextUrl));
  }

  return null;
};

/** Filtreli ve sayfalı listeler, önbellekteki sayfa yerine dinamik karşılığına gider. */
function handlePublicPage(req: NextRequest): NextResponse {
  const response = intlMiddleware(req);
  if (response.headers.has('location')) return response;

  // next-intl Türkçe adresi (`/tr/proje`) dosya yoluna (`/tr/project`) çevirir.
  const target = new URL(
    response.headers.get('x-middleware-rewrite') ?? req.url
  );
  const listingPath = resolveListingPath(target.pathname, target.searchParams);
  if (!listingPath) return response;

  target.pathname = listingPath;
  const headers = new Headers(response.headers);
  headers.delete('x-middleware-next');
  return NextResponse.rewrite(target, { headers });
}

export async function proxy(req: NextRequest) {
  const isAuthPage = testPagesRegex(authPages, req.nextUrl.pathname);
  const isProtectedPage = testPagesRegex(protectedPages, req.nextUrl.pathname);
  const isAdminPage = testPagesRegex(adminPages, req.nextUrl.pathname);
  const isSuperAdminPage = testPagesRegex(superAdminPages, req.nextUrl.pathname);

  const hasSession = hasSessionCookie(req.cookies.getAll().map((c) => c.name));

  // Oturum yalnızca sonucu değiştirebileceği sayfalarda çözülür.
  const needsAuthCheck =
    isProtectedPage || isAdminPage || (isAuthPage && hasSession);
  const authResponse = needsAuthCheck
    ? await handleAuth(
        req,
        isAuthPage,
        isProtectedPage,
        isAdminPage,
        isSuperAdminPage
      )
    : null;
  const response = authResponse ?? handlePublicPage(req);

  setLocaleCookie(req, response);
  setSessionHintCookie(req, response, hasSession);

  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next|_vercel|sitemap|icon|apple-icon|opengraph-image|feed\\.xml|.*\\..*).*)',
    // Etiket adında nokta olabilir ("next.js"); üstteki kural onları dosya sanar.
    '/(tr|en)/blog/(tag|etiket|category|kategori)/:name',
  ],
};

function setLocaleCookie(req: NextRequest, response: NextResponse) {
  const urlLocale = locales.find((l) =>
    req.nextUrl.pathname.startsWith(`/${l}`)
  );

  const existingLocaleCookie =
    req.cookies.get('NEXT_LOCALE')?.value === urlLocale;

  if (!existingLocaleCookie) {
    const locale = urlLocale || defaultLocale;
    response.cookies.set('NEXT_LOCALE', locale);
  }
}

function setSessionHintCookie(
  req: NextRequest,
  response: NextResponse,
  hasSession: boolean
) {
  const hasHint = req.cookies.has(SESSION_HINT_COOKIE);

  if (hasSession && !hasHint) {
    response.cookies.set(SESSION_HINT_COOKIE, '1', {
      path: '/',
      sameSite: 'lax',
      secure: req.nextUrl.protocol === 'https:',
    });
  } else if (!hasSession && hasHint) {
    response.cookies.delete(SESSION_HINT_COOKIE);
  }
}
