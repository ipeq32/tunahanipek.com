import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://tuna.hn',
  build: { inlineStylesheets: 'always' },
  i18n: { locales: ['tr', 'en'], defaultLocale: 'tr' },
});
