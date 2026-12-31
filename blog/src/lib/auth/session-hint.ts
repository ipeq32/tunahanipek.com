/**
 * Oturum çerezi `httpOnly` olduğu için tarayıcı onu göremez. `proxy`, oturum
 * çerezi varsa yanına içeriksiz bu işareti koyar; işaret yoksa ziyaretçi için
 * `/api/auth/session` hiç çağrılmaz. Yetki vermez, yalnızca "sormaya değer" der.
 */
export const SESSION_HINT_COOKIE = 'blog-session-hint';

/** `__Secure-` ön eki ve büyük oturumlarda eklenen `.0`, `.1` parçaları dahil. */
const SESSION_COOKIE_PATTERN = /^(__Secure-)?authjs\.session-token(\.\d+)?$/;

export function hasSessionCookie(cookieNames: string[]): boolean {
  return cookieNames.some((name) => SESSION_COOKIE_PATTERN.test(name));
}

export function hasSessionHint(cookieHeader: string): boolean {
  return cookieHeader
    .split('; ')
    .some((cookie) => cookie === `${SESSION_HINT_COOKIE}=1`);
}
