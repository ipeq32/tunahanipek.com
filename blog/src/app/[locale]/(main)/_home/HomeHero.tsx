import Image from 'next/image';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { getFormatter, getTranslations } from 'next-intl/server';

import { Button } from '@/components/ui/button';
import type { Locale } from '@/i18n/request';
import { Link } from '@/navigation';
import type { IGetBlog } from '@/types/blog';

type HomeHeroProps = {
  locale: Locale;
  latestPost?: IGetBlog;
  stats: { posts: number; projects: number; topics: number };
};

export async function HomeHero({ locale, latestPost, stats }: HomeHeroProps) {
  const [t, tAbout, format] = await Promise.all([
    getTranslations({ locale, namespace: 'HomePage' }),
    getTranslations({ locale, namespace: 'Pages.About' }),
    getFormatter({ locale }),
  ]);

  const visibleStats = [
    { label: t('statPosts'), value: stats.posts },
    { label: t('statProjects'), value: stats.projects },
    { label: t('statTopics'), value: stats.topics },
  ].filter((stat) => stat.value > 0);

  return (
    <section className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
      <div className="relative flex flex-col justify-center overflow-hidden rounded-2xl border border-border/60 bg-card/60 p-6 shadow-sm sm:p-8 lg:p-12">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-teal-500/15 blur-3xl"
          aria-hidden
        />
        <div className="relative space-y-5">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="font-medium text-teal-700 dark:text-teal-300">
              {tAbout('role')}
            </span>
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              {tAbout('location')}
            </span>
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            <span className="text-gradient">{t('title')}</span>
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t('heroLead')}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button variant="accent" size="lg" asChild>
              <Link href="/blog">
                {t('ctaBlog')}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/project">{t('ctaProjects')}</Link>
            </Button>
          </div>
          {visibleStats.length > 0 ? (
            <dl className="flex flex-wrap gap-x-10 gap-y-3 border-t border-border/60 pt-5">
              {visibleStats.map((stat) => (
                <div key={stat.label} className="flex items-baseline gap-2">
                  <dt className="order-2 text-sm text-muted-foreground">
                    {stat.label}
                  </dt>
                  <dd className="text-2xl font-bold tabular-nums">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </div>

      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border/60 bg-slate-950 shadow-sm sm:aspect-[16/10] lg:aspect-auto lg:min-h-[30rem]">
        <Image
          src="/tunahanipek-studio.jpg"
          alt={t('portraitAlt')}
          fill
          priority
          fetchPriority="high"
          sizes="(max-width: 1024px) 100vw, (max-width: 1280px) 40vw, 510px"
          className="object-cover object-[50%_18%]"
        />
        {latestPost ? (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent p-5 pt-20 text-white sm:p-6 sm:pt-24">
            <p className="flex items-center gap-2 text-xs font-medium text-teal-300">
              {t('latestPost')}
              <time
                dateTime={latestPost.createdAt.toISOString()}
                className="text-slate-300"
              >
                {format.dateTime(latestPost.createdAt, { dateStyle: 'medium' })}
              </time>
            </p>
            <Link
              href={{ pathname: '/blog/[id]', params: { id: latestPost.id } }}
              className="group mt-2 flex items-start justify-between gap-3 text-lg font-semibold leading-snug after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-teal-400"
            >
              <span className="line-clamp-3 group-hover:text-teal-200">
                {latestPost.title}
              </span>
              <ArrowUpRight
                className="mt-1 h-5 w-5 shrink-0 text-teal-300 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
