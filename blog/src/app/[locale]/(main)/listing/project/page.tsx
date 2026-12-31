import { resolvePageLocale } from '@/i18n/page-locale';
import { type ListingSearchParams, readListingQuery } from '@/lib/listing-route';

import { ProjectListView } from '../../project/_features/ProjectListView';

export { generateMetadata } from '../../project/page';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: ListingSearchParams;
};

export default async function PagedProjectPage({ params, searchParams }: Props) {
  const locale = await resolvePageLocale(params);
  return (
    <ProjectListView
      locale={locale}
      query={await readListingQuery(searchParams)}
    />
  );
}
