import { defaultLocale } from '@/config';

export function getPublishedTranslationLocaleCodes(locale: string): string[] {
  if (locale === defaultLocale) {
    return [locale];
  }

  return [locale, defaultLocale];
}

type TextFilter = { contains: string; mode: 'insensitive' };

type TranslationFilter = {
  some: {
    published: true;
    language: { code: { in: string[] }; isActive: true };
  };
};

type BlogTranslationFilter = {
  some: TranslationFilter['some'] & {
    OR?: Array<{
      title?: TextFilter;
      summary?: TextFilter;
      content?: TextFilter;
    }>;
  };
};

/** Yazı ve proje çevirileri için ortak yayın koşulu. */
export function publishedTranslationFilter(locale: string): TranslationFilter {
  return {
    some: {
      published: true,
      language: {
        code: { in: getPublishedTranslationLocaleCodes(locale) },
        isActive: true,
      },
    },
  };
}

/** Yazı araması: başlık, özet ve içerik. */
export function blogSearchFilter(
  locale: string,
  search?: string,
): BlogTranslationFilter {
  const { some } = publishedTranslationFilter(locale);
  const term = search?.trim();
  if (!term) return { some };

  const contains: TextFilter = { contains: term, mode: 'insensitive' };
  return {
    some: {
      ...some,
      OR: [{ title: contains }, { summary: contains }, { content: contains }],
    },
  };
}
