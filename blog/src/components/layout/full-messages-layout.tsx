import { NextSSRPlugin } from '@uploadthing/react/next-ssr-plugin';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { extractRouterConfig } from 'uploadthing/server';

import { ourFileRouter } from '@/app/api/uploadthing/core';
import { resolvePageLocale } from '@/i18n/page-locale';

type FullMessagesLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

/** Panel, ayar ve giriş sayfaları: tüm çeviriler ve dosya yükleme ayarı. */
export async function FullMessagesLayout({
  children,
  params,
}: FullMessagesLayoutProps) {
  await resolvePageLocale(params);

  return (
    <NextIntlClientProvider messages={await getMessages()}>
      <NextSSRPlugin routerConfig={extractRouterConfig(ourFileRouter)} />
      {children}
    </NextIntlClientProvider>
  );
}
