import { routing } from './config';

import { createNavigation } from 'next-intl/navigation';
import { IntentLink } from '@/components/navigation/intent-link';
import { stripListingSegment } from '@/lib/listing-route';
import {
  hrefLooksLikeAuth,
  startPendingNavigation,
} from '@/lib/navigation/pending-navigation';

const navigation = createNavigation(routing);

export const { getPathname, redirect } = navigation;

export const Link = IntentLink as typeof navigation.Link;

type Pathname = ReturnType<typeof navigation.usePathname>;

export function usePathname(): Pathname {
  return stripListingSegment(navigation.usePathname()) as Pathname;
}

export function useRouter() {
  const router = navigation.useRouter();

  return {
    ...router,
    push: ((href, options) => {
      if (!hrefLooksLikeAuth(href)) {
        startPendingNavigation();
      }
      return router.push(href, options);
    }) as typeof router.push,
    replace: ((href, options) => {
      if (!hrefLooksLikeAuth(href)) {
        startPendingNavigation();
      }
      return router.replace(href, options);
    }) as typeof router.replace,
  };
}
