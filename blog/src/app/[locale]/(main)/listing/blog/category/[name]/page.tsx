import { resolvePageLocale } from '@/i18n/page-locale';
import { type ListingSearchParams, readListingQuery } from '@/lib/listing-route';

import {
  buildTaxonomyMetadata,
  TaxonomyListView,
  type TaxonomyParams,
} from '../../../../blog/_features/TaxonomyListView';

type Props = {
  params: TaxonomyParams;
  searchParams: ListingSearchParams;
};

export function generateMetadata({ params }: Props) {
  return buildTaxonomyMetadata('category', params);
}

export default async function FilteredBlogCategoryPage({
  params,
  searchParams,
}: Props) {
  const locale = await resolvePageLocale(params);
  return (
    <TaxonomyListView
      kind="category"
      locale={locale}
      encodedName={(await params).name}
      query={await readListingQuery(searchParams)}
    />
  );
}
