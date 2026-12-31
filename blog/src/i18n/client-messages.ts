import pick from 'lodash/pick';
import type { Messages } from 'next-intl';

/**
 * Herkese açık sayfalarda tarayıcıya giden çeviriler. Dosyanın tamamı ~80 KB;
 * her sayfanın HTML'ine iki kez yazıldığı için yalnızca istemci bileşenlerinin
 * okuduğu bölümler gönderilir. Panel, ayar ve giriş sayfaları hepsini
 * `FullMessagesProvider` ile alır. Eksik bölümü `client-messages.test.ts` yakalar.
 */
export const PUBLIC_CLIENT_NAMESPACES = [
  'A11y',
  'Blog.LocaleFallback',
  'Blog.Taxonomy',
  'Blog.searchClear',
  'Blog.searchPlaceholder',
  'Blog.searchSubmit',
  'Comments',
  'CookieConsent',
  'Error',
  'Footer.Mail',
  'LocaleSwitcher',
  'Navbar',
  'Pages.Contact.Form',
  'Pages.Project.LocaleFallback',
  'Pages.Project.galleryExpand',
  'Pages.Project.galleryImageAlt',
  'Pages.Project.gallerySubtitle',
  'Pages.Project.galleryTitle',
  'Pagination',
  'ThemeSwitcher',
  'Ui',
] as const;

export function pickPublicMessages(messages: Messages): Partial<Messages> {
  return pick(messages, PUBLIC_CLIENT_NAMESPACES);
}
