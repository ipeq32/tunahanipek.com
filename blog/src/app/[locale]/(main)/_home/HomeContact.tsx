import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { SiteContactDetails } from '@/components/layout/site-contact-details';
import { Button } from '@/components/ui/button';
import type { Locale } from '@/i18n/request';
import type { SiteOwnerProfile } from '@/lib/site-owner';
import { cn } from '@/lib/utils';
import { Link } from '@/navigation';

type HomeContactProps = { locale: Locale; owner: SiteOwnerProfile | null };

export async function HomeContact({ locale, owner }: HomeContactProps) {
  const t = await getTranslations({ locale, namespace: 'HomePage' });

  return (
    <section
      className={cn(
        'grid items-center gap-8 rounded-2xl border border-teal-500/20 bg-gradient-to-br from-teal-500/10 via-cyan-500/10 to-transparent p-6 shadow-sm sm:p-8 lg:p-12',
        owner && 'lg:grid-cols-2',
      )}
    >
      <div className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          {t('ctaSectionTitle')}
        </h2>
        <p className="max-w-md text-muted-foreground">
          {t('ctaSectionDescription')}
        </p>
        <Button variant="accent" size="lg" asChild>
          <Link href="/contact">
            {t('ctaContact')}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </Button>
      </div>
      {owner ? (
        <SiteContactDetails
          owner={owner}
          emailLabel={t('contactPersonalEmail')}
          corporateEmailLabel={t('contactCorporateEmail')}
          phoneLabel={t('contactPhone')}
          addressLabel={t('contactAddress')}
          websiteLabel={t('contactWebsite')}
          className="grid gap-3"
        />
      ) : null}
    </section>
  );
}
