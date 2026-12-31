import 'server-only';


import { PRIMARY_SUPER_ADMIN_EMAIL } from '@/lib/admin/users/primary-super-admin';
import { formatAddressLine } from '@/lib/address/format';
import {
  parseAddressDataJson,
  type AddressData,
} from '@/lib/address/types';
import {
  buildMapsHref,
  formatAddressShort,
  resolvePublicEmail,
} from '@/lib/contact/display';
import { cachePublicQueryWithSnapshot } from '@/lib/data/public-cache';
import { PUBLIC_CACHE_TAGS } from '@/lib/data/public-cache-tags';
import { prisma } from '@/lib/prisma';
import { querySiteOwnerFromSnapshot } from '@/lib/public-snapshot/query';

export type SiteOwnerProfile = {
  name: string;
  email: string;
  contactEmail: string | null;
  publicEmail: string;
  phone: string | null;
  address: string | null;
  addressData: AddressData | null;
  addressShort: string | null;
  mapsHref: string | null;
  website: string | null;
  image: string | null;
  bio: string | null;
};

function mapSiteOwner(user: {
  name: string;
  email: string;
  contactEmail: string | null;
  phone: string | null;
  address: string | null;
  addressData: unknown;
  website: string | null;
  image: string | null;
  bio: string | null;
}): SiteOwnerProfile {
  const addressData = parseAddressDataJson(user.addressData);
  const address =
    user.address?.trim() ||
    (addressData ? formatAddressLine(addressData) : null);

  return {
    name: user.name,
    email: user.email,
    contactEmail: user.contactEmail,
    publicEmail: resolvePublicEmail(user.contactEmail, user.email),
    phone: user.phone,
    address,
    addressData,
    addressShort: formatAddressShort(addressData, address),
    mapsHref: buildMapsHref(addressData, address),
    website: user.website,
    image: user.image,
    bio: user.bio,
  };
}

async function querySiteOwner(): Promise<SiteOwnerProfile | null> {
  const user = await prisma.user.findFirst({
    where: {
      email: PRIMARY_SUPER_ADMIN_EMAIL,
      deletedAt: null,
    },
    select: {
      name: true,
      email: true,
      contactEmail: true,
      phone: true,
      address: true,
      addressData: true,
      website: true,
      image: true,
      bio: true,
    },
  });

  if (!user) {
    return null;
  }

  return mapSiteOwner(user);
}

export const getSiteOwner = cachePublicQueryWithSnapshot(
  'site-owner',
  [PUBLIC_CACHE_TAGS.siteOwner],
  querySiteOwner,
  (snapshot) => (snapshot ? querySiteOwnerFromSnapshot(snapshot) : null),
);

export async function getSiteOwnerDirect(): Promise<SiteOwnerProfile | null> {
  return querySiteOwner();
}
