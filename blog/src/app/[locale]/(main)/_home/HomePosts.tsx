import { getFormatter, getTranslations } from 'next-intl/server';

import BlogImage from '@/components/blog/BlogImage';
import { Badge } from '@/components/ui/badge';
import type { Locale } from '@/i18n/request';
import { stripHtmlText } from '@/lib/translation-form-utils';
import { Link } from '@/navigation';
import type { IGetBlog } from '@/types/blog';

import { SectionHeading } from './SectionHeading';

const CARD =
  'group relative overflow-hidden rounded-2xl border border-border/60 bg-card/80 shadow-sm transition-colors hover:border-teal-500/40';
/** Bağlantı başlıkta durur, kartın tamamı tıklanır. */
const CARD_LINK =
  'after:absolute after:inset-0 group-hover:text-teal-700 focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring dark:group-hover:text-teal-400';

type HomePostsProps = { locale: Locale; posts: IGetBlog[] };

/** Bir büyük, yanında beş küçük yazı. */
export async function HomePosts({ locale, posts }: HomePostsProps) {
  const [lead, ...rest] = posts;
  if (!lead) return null;

  const [t, format] = await Promise.all([
    getTranslations({ locale, namespace: 'HomePage' }),
    getFormatter({ locale }),
  ]);
  const meta = (post: IGetBlog) => (
    <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
      <time dateTime={post.createdAt.toISOString()}>
        {format.dateTime(post.createdAt, { dateStyle: 'medium' })}
      </time>
      {post.categories[0] ? (
        <>
          <span aria-hidden>·</span>
          <span>{post.categories[0]}</span>
        </>
      ) : null}
    </p>
  );
  const href = (post: IGetBlog) =>
    ({ pathname: '/blog/[id]', params: { id: post.id } }) as const;

  return (
    <section className="space-y-5">
      <SectionHeading
        title={t('recentPosts')}
        link={{ href: '/blog', label: t('viewAll') }}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <article className={`${CARD} flex flex-col`}>
          <div className="relative aspect-[16/9] overflow-hidden lg:aspect-auto lg:min-h-64 lg:flex-1">
            <BlogImage
              src={lead.image}
              fallbackSrc={lead.shortImage}
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
          <div className="space-y-3 p-5 sm:p-6">
            {meta(lead)}
            <h3 className="text-xl font-semibold leading-snug tracking-tight sm:text-2xl">
              <Link href={href(lead)} className={CARD_LINK}>
                {lead.title}
              </Link>
            </h3>
            <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
              {stripHtmlText(lead.summary)}
            </p>
            {lead.tags.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {lead.tags.slice(0, 4).map((tag) => (
                  <Badge key={tag} variant="accent">
                    #{tag}
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>
        </article>

        {rest.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {rest.map((post) => (
              <li key={post.id} className="flex flex-1">
                <article className={`${CARD} flex w-full items-stretch`}>
                  <div className="relative w-28 shrink-0 overflow-hidden sm:w-40">
                    <BlogImage
                      src={post.shortImage}
                      fallbackSrc={post.image}
                      alt=""
                      fill
                      sizes="160px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex min-h-[6.5rem] min-w-0 flex-1 flex-col justify-center gap-1.5 p-4">
                    {meta(post)}
                    <h3 className="line-clamp-2 font-semibold leading-snug tracking-tight">
                      <Link href={href(post)} className={CARD_LINK}>
                        {post.title}
                      </Link>
                    </h3>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
