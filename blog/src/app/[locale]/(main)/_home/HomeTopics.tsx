import { getTranslations } from 'next-intl/server';

import type { Locale } from '@/i18n/request';
import type { BlogTopic } from '@/lib/topics';
import { Link } from '@/navigation';

import { SectionHeading } from './SectionHeading';

type HomeTopicsProps = { locale: Locale; topics: BlogTopic[] };

export async function HomeTopics({ locale, topics }: HomeTopicsProps) {
  if (topics.length === 0) return null;
  const t = await getTranslations({ locale, namespace: 'HomePage' });

  return (
    <section className="space-y-5">
      <SectionHeading
        title={t('topicsTitle')}
        description={t('topicsDescription')}
      />
      <ul className="flex flex-wrap gap-3">
        {topics.map((topic) => (
          <li key={topic.name}>
            <Link
              href={{
                pathname: '/blog/category/[name]',
                params: { name: topic.name },
              }}
              className="flex items-baseline gap-2 rounded-xl border border-border/60 bg-card/80 px-4 py-3 shadow-sm transition-colors hover:border-teal-500/40 hover:bg-teal-500/5"
            >
              <span className="font-medium">{topic.name}</span>
              <span className="text-xs tabular-nums text-muted-foreground">
                {t('topicPosts', { count: topic.posts })}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
