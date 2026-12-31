import BlogFeature from './_features/Blog';
import BlogComments from '@/components/blog/BlogComments';
import { getPublishedBlogById, getPublishedBlogIds } from '@/lib/data/blogs';
import { getApprovedCommentViewsPaginated } from '@/lib/data/comments';
import { withPublicDataFallback } from '@/lib/data/with-public-data-fallback';
import { buildPaginatedResult, DEFAULT_PAGE_SIZE } from '@/lib/pagination';
import { resolvePageLocale } from '@/i18n/page-locale';
import { parseLocale } from '@/i18n/request';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/json-ld';
import { buildArticleJsonLd } from '@/lib/json-ld';
import {
  getCanonicalPath,
  getLanguageAlternates,
  getLocalizedPathname,
} from '@/lib/localized-path';

type Props = {
  params: Promise<{
    locale: string;
    id: string;
  }>;
};

export async function generateStaticParams() {
  const { value: ids } = await withPublicDataFallback(
    'blog.ids',
    getPublishedBlogIds,
    [],
    { fromSnapshot: ({ blogs }) => blogs.map(({ id }) => id) },
  );
  return ids.map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, locale: localeParam } = await params;
  const locale = parseLocale(localeParam);
  const [blog, t] = await Promise.all([
    getPublishedBlogById(id, locale),
    getTranslations({ locale, namespace: 'Blog' }),
  ]);

  if (!blog) {
    return { title: t('notFoundTitle') };
  }

  const plainSummary = blog.summary.replace(/<[^>]*>/g, '').slice(0, 160);
  const images = blog.image ? [blog.image] : [];
  const canonical = getCanonicalPath('/blog/[id]', locale, { '[id]': id });
  const languages = getLanguageAlternates(
    '/blog/[id]',
    { '[id]': id },
    blog.availableLocales,
  );

  return {
    title: blog.title,
    description: plainSummary,
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      title: blog.title,
      description: plainSummary,
      type: 'article',
      locale,
      url: canonical,
      images,
    },
    twitter: {
      card: blog.image ? 'summary_large_image' : 'summary',
      title: blog.title,
      description: plainSummary,
      images,
    },
  };
}

async function page({ params }: Props) {
  const { id } = await params;
  const locale = await resolvePageLocale(params);
  const blogData = await getPublishedBlogById(id, locale);

  if (!blogData) {
    notFound();
  }

  // Yedekte yorum yoktur; veritabanı kapalıyken yazı yorumsuz açılır.
  const noComments = buildPaginatedResult([], 1, DEFAULT_PAGE_SIZE, 0);
  const { value: comments } = await withPublicDataFallback(
    'blog.comments',
    () => getApprovedCommentViewsPaginated(id, locale, 1, DEFAULT_PAGE_SIZE),
    noComments,
    { fromSnapshot: () => noComments },
  );

  const blogPath = getLocalizedPathname('/blog/[id]', locale, { '[id]': id });
  const plainSummary = blogData.summary.replace(/<[^>]*>/g, '').slice(0, 160);

  return (
    <>
      <JsonLd
        data={buildArticleJsonLd({
          locale,
          path: blogPath,
          title: blogData.title,
          description: plainSummary,
          image: blogData.image,
          datePublished: blogData.createdAt,
          dateModified: blogData.updatedAt,
        })}
      />
      <BlogFeature data={blogData} locale={locale} />
      <BlogComments
        blogId={id}
        initialComments={comments.data}
        initialPagination={comments.pagination}
      />
    </>
  );
}

export default page;
