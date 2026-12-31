/**
 * E-postanın veritabanında saklanan tek biçimi. `User.email` sütunu büyük/küçük
 * harfe duyarlı olduğu için kayıt, giriş ve OAuth aynı biçimi kullanmalıdır.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
