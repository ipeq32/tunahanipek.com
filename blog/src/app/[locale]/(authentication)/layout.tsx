import { FullMessagesLayout } from '@/components/layout/full-messages-layout';
import { resolvePageLocale } from '@/i18n/page-locale';

import AuthenticationLayout from './AuthenticationLayoutClient';

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function AuthenticationLayoutPage({
  children,
  params,
}: Props) {
  const locale = await resolvePageLocale(params);

  return (
    <FullMessagesLayout params={params}>
      <AuthenticationLayout locale={locale}>{children}</AuthenticationLayout>
    </FullMessagesLayout>
  );
}
