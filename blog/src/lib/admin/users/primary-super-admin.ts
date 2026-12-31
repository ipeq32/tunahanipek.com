export const PRIMARY_SUPER_ADMIN_EMAIL =
  process.env.PRIMARY_SUPER_ADMIN_EMAIL ?? 'tnhnipek@gmail.com';

/**
 * Bilerek tam eşleşme arar. `User.email` benzersiz ama büyük/küçük harfe duyarlı:
 * burada harfleri eşitlemek, sahibin adresini farklı harflerle kaydeden birine
 * tam yetki verirdi.
 */
export function isPrimarySuperAdmin(email?: string | null): boolean {
  return Boolean(email) && email === PRIMARY_SUPER_ADMIN_EMAIL;
}

/**
 * Sunucudaki yetki kontrolleri bunu kullanır. `PRIMARY_SUPER_ADMIN_ID` ayarlıysa
 * kullanıcı kimliği de eşleşmelidir; böylece adres boşa çıkıp yeniden
 * kaydedilse bile yetki devralınamaz.
 */
export function isPrimarySuperAdminUser(user: {
  id?: string | null;
  email?: string | null;
}): boolean {
  if (!isPrimarySuperAdmin(user.email)) return false;

  const ownerId = process.env.PRIMARY_SUPER_ADMIN_ID?.trim();
  return !ownerId || user.id === ownerId;
}
