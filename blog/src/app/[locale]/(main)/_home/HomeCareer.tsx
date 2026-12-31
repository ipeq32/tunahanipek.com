import { getTranslations } from 'next-intl/server';

import { Badge } from '@/components/ui/badge';
import type { Locale } from '@/i18n/request';
import { cn } from '@/lib/utils';
import type { ExperienceItem, TechGroup } from '@/types/about';

import { SectionHeading } from './SectionHeading';

/** Dar ekranda yalnızca son işler; genişte sütun teknolojilerle aynı boyda durur. */
const CAREER_ITEMS_ON_SMALL_SCREENS = 5;
const TECH_PER_GROUP = 6;

/** Hakkımda sayfasının özeti; içerik oradaki çevirilerden gelir. */
export async function HomeCareer({ locale }: { locale: Locale }) {
  const [t, tAbout] = await Promise.all([
    getTranslations({ locale, namespace: 'HomePage' }),
    getTranslations({ locale, namespace: 'Pages.About' }),
  ]);
  const experience = tAbout.raw('experience') as ExperienceItem[];
  const techGroups = tAbout.raw('techGroups') as TechGroup[];

  return (
    <div className="grid gap-12 lg:grid-cols-2 lg:gap-10">
      <section className="space-y-5">
        <SectionHeading
          title={t('careerTitle')}
          link={{ href: '/about-me', label: t('careerLink') }}
        />
        <ol className="space-y-6 border-l border-border pl-6">
          {experience.map((item, index) => (
            <li
              key={`${item.company}-${item.period}`}
              className={cn(
                'relative',
                index >= CAREER_ITEMS_ON_SMALL_SCREENS && 'max-lg:hidden',
              )}
            >
              <span
                className={cn(
                  'absolute -left-[1.8125rem] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-background',
                  index === 0 ? 'bg-teal-500' : 'bg-muted-foreground/40',
                )}
                aria-hidden
              />
              <p className="text-xs tabular-nums text-muted-foreground">
                {item.period}
              </p>
              <h3 className="mt-1 font-semibold leading-snug">{item.role}</h3>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {item.company}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-5">
        <SectionHeading
          title={t('techTitle')}
          link={{ href: '/about-me', label: t('techLink') }}
        />
        <dl className="divide-y divide-border/60 rounded-2xl border border-border/60 bg-card/60 px-5 shadow-sm">
          {techGroups.map((group) => (
            <div key={group.label} className="space-y-2 py-4">
              <dt className="text-sm font-medium">{group.label}</dt>
              <dd className="flex flex-wrap gap-1.5">
                {group.items.slice(0, TECH_PER_GROUP).map((item) => (
                  <Badge key={item}>{item}</Badge>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
