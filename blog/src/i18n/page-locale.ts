import { setRequestLocale } from 'next-intl/server';

import { parseLocale, type Locale } from '@/i18n/request';

/**
 * Dili istekten değil adresten alır; sayfa ancak böyle önbelleğe girebilir.
 * Next.js düzen ile sayfayı ayrı çizebildiği için her ikisi de çağırmalıdır.
 */
export async function resolvePageLocale(
  params: Promise<{ locale: string }>,
): Promise<Locale> {
  const locale = parseLocale((await params).locale);
  setRequestLocale(locale);
  return locale;
}
