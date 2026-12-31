import { SiteContainer } from '@/components/layout/site-container';
import NavContact from '@/components/sidebar/Contact';
import Footer from '@/components/sidebar/Footer';
import Navbar from '@/components/sidebar/Navbar';
import { resolvePageLocale } from '@/i18n/page-locale';
import { getTranslations } from 'next-intl/server';

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

const MainLayout = async ({ children, params }: Props) => {
  const locale = await resolvePageLocale(params);
  const t = await getTranslations({ locale, namespace: 'A11y' });

  return (
    <div className="mesh-background flex flex-1 flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-teal-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2"
      >
        {t('skipToContent')}
      </a>
      <NavContact locale={locale} />
      <Navbar />
      <main
        id="main-content"
        className="flex flex-1 flex-col pb-16 pt-2"
      >
        <SiteContainer className="flex flex-1 flex-col">{children}</SiteContainer>
      </main>
      <Footer locale={locale} />
    </div>
  );
};

export default MainLayout;
