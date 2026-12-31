import { getTranslations } from 'next-intl/server';

import BlogSearch from '@/components/blog/BlogSearch';
import TaxonomyFilter from '@/components/blog/TaxonomyFilter';
import { ContentUnavailableNotice } from '@/components/layout/content-unavailable-notice';
import PaginationComponent from '@/components/pagination';
import HeaderTemplate from '@/components/templates/HeaderTemplate';
import type { Locale } from '@/i18n/request';
import { getAllCategories, getAllTags } from '@/lib/blog-taxonomy';
import { getPublishedBlogs } from '@/lib/data/blogs';
import { withPublicDataFallback } from '@/lib/data/with-public-data-fallback';
import type { ListingQuery } from '@/lib/listing-route';
import { queryPublishedBlogsFromSnapshot } from '@/lib/public-snapshot/query';

import BlogsFeature from './Blogs';

type BlogListViewProps = {
  locale: Locale;
  query: ListingQuery;
};

export async function BlogListView({ locale, query }: BlogListViewProps) {
  const { page, limit, search, tag, category } = query;
  const filters = { search, tag, category, locale };

  const [t, tags, categories, blogResult] = await Promise.all([
    getTranslations({ locale, namespace: 'Blog' }),
    getAllTags(),
    getAllCategories(),
    withPublicDataFallback(
      'blog.list',
      () => getPublishedBlogs(page, limit, filters),
      { data: [], total: 0, page, limit },
      {
        fromSnapshot: (snapshot) =>
          queryPublishedBlogsFromSnapshot(snapshot, page, limit, filters),
      },
    ),
  ]);
  const { data, total } = blogResult.value;

  return (
    <>
      <HeaderTemplate title={t('title')} description={t('description')} />
      {blogResult.unavailable ? (
        <ContentUnavailableNotice locale={locale} />
      ) : null}
      <BlogSearch initialQuery={search ?? ''} />
      <TaxonomyFilter
        tags={tags}
        categories={categories}
        activeTag={tag}
        activeCategory={category}
      />
      <BlogsFeature data={data} locale={locale} />
      <PaginationComponent
        total={total}
        currentPage={page}
        limit={limit}
        isShowPagination={total > limit}
        searchQuery={search}
        activeTag={tag}
        activeCategory={category}
      />
    </>
  );
}
