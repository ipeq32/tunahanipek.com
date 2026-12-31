import { resolvePageLocale } from '@/i18n/page-locale';
import { type ListingSearchParams, readListingQuery } from '@/lib/listing-route';

import { BlogListView } from '../../blog/_features/BlogListView';

export { generateMetadata } from '../../blog/page';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: ListingSearchParams;
};

export default async function FilteredBlogPage({ params, searchParams }: Props) {
  const locale = await resolvePageLocale(params);
  return (
    <BlogListView locale={locale} query={await readListingQuery(searchParams)} />
  );
}
