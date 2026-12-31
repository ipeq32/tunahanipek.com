import { resolvePageLocale } from '@/i18n/page-locale';
import { DEFAULT_LISTING_QUERY } from '@/lib/listing-route';

import {
  buildTaxonomyMetadata,
  getTaxonomyStaticParams,
  TaxonomyListView,
  type TaxonomyParams,
} from '../../_features/TaxonomyListView';

type Props = { params: TaxonomyParams };

export function generateStaticParams() {
  return getTaxonomyStaticParams('category');
}

export function generateMetadata({ params }: Props) {
  return buildTaxonomyMetadata('category', params);
}

export default async function BlogCategoryPage({ params }: Props) {
  const locale = await resolvePageLocale(params);
  return (
    <TaxonomyListView
      kind="category"
      locale={locale}
      encodedName={(await params).name}
      query={DEFAULT_LISTING_QUERY}
    />
  );
}
