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
  return getTaxonomyStaticParams('tag');
}

export function generateMetadata({ params }: Props) {
  return buildTaxonomyMetadata('tag', params);
}

export default async function BlogTagPage({ params }: Props) {
  const locale = await resolvePageLocale(params);
  return (
    <TaxonomyListView
      kind="tag"
      locale={locale}
      encodedName={(await params).name}
      query={DEFAULT_LISTING_QUERY}
    />
  );
}
