import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import BlogBackLink from '@/components/blog/BlogBackLink';
import TaxonomySearch from '@/components/blog/TaxonomySearch';
import { ContentUnavailableNotice } from '@/components/layout/content-unavailable-notice';
import PaginationComponent from '@/components/pagination';
import HeaderTemplate from '@/components/templates/HeaderTemplate';
import { type Locale, parseLocale } from '@/i18n/request';
import { getAllCategories, getAllTags } from '@/lib/blog-taxonomy';
import { getPublishedBlogs } from '@/lib/data/blogs';
import { withPublicDataFallback } from '@/lib/data/with-public-data-fallback';
import type { ListingQuery } from '@/lib/listing-route';
import {
  getCanonicalPath,
  getLanguageAlternates,
} from '@/lib/localized-path';
import { queryPublishedBlogsFromSnapshot } from '@/lib/public-snapshot/query';

import BlogsFeature from './Blogs';

type TaxonomyKind = 'tag' | 'category';

export type TaxonomyParams = Promise<{ locale: string; name: string }>;

const COPY = {
  tag: { title: 'tagTitle', description: 'tagDescription' },
  category: { title: 'categoryTitle', description: 'categoryDescription' },
} as const;

function getTaxonomyItems(kind: TaxonomyKind) {
  return kind === 'tag' ? getAllTags() : getAllCategories();
}

export async function getTaxonomyStaticParams(kind: TaxonomyKind) {
  const items = await getTaxonomyItems(kind);
  return items.map(({ name }) => ({ name }));
}

export async function buildTaxonomyMetadata(
  kind: TaxonomyKind,
  params: TaxonomyParams,
): Promise<Metadata> {
  const { locale: localeParam, name: encoded } = await params;
  const locale = parseLocale(localeParam);
  const name = decodeURIComponent(encoded);
  const t = await getTranslations({ locale, namespace: 'Blog.Taxonomy' });
  const route = `/blog/${kind}/[name]` as const;
  const title = t(COPY[kind].title, { name });
  const description = t(COPY[kind].description, { name });
  const canonical = getCanonicalPath(route, locale, { '[name]': encoded });

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: getLanguageAlternates(route, { '[name]': encoded }),
    },
    openGraph: {
      title,
      description,
      type: 'website',
      locale,
      url: canonical,
      images: ['/opengraph-image'],
    },
  };
}

type TaxonomyListViewProps = {
  kind: TaxonomyKind;
  locale: Locale;
  /** Adresteki hâliyle, çözülmemiş ad. */
  encodedName: string;
  query: ListingQuery;
};

export async function TaxonomyListView({
  kind,
  locale,
  encodedName,
  query: { page, limit, search },
}: TaxonomyListViewProps) {
  const name = decodeURIComponent(encodedName);

  // Uydurma adlar veritabanına gitmeden 404 olur. Boş liste, etiketlerin
  // okunamadığı anlamına gelebilir; o durumda kararı aşağıdaki sorgu verir.
  const known = await getTaxonomyItems(kind);
  if (known.length > 0 && !known.some((item) => item.name === name)) {
    notFound();
  }

  const filters = { [kind]: name, search, locale };
  const [t, blogResult] = await Promise.all([
    getTranslations({ locale, namespace: 'Blog.Taxonomy' }),
    withPublicDataFallback(
      `blog.${kind}`,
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
      <BlogBackLink />
      <HeaderTemplate
        title={t(COPY[kind].title, { name })}
        description={t(COPY[kind].description, { name })}
      />
      {blogResult.unavailable ? (
        <ContentUnavailableNotice locale={locale} />
      ) : null}
      <TaxonomySearch scope={kind} name={name} initialQuery={search} />
      <BlogsFeature data={data} locale={locale} />
      <PaginationComponent
        total={total}
        currentPage={page}
        limit={limit}
        isShowPagination={total > limit}
        searchQuery={search}
      />
    </>
  );
}
