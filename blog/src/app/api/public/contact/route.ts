import { NextResponse } from 'next/server';

import { getSiteOwner, type SiteOwnerProfile } from '@/lib/site-owner';

/** Önbellekten sunulur; profil değişince `revalidateSiteOwner` yeniler. */
export const dynamic = 'force-static';

export type PublicContactEmailId = 'corporate' | 'personal';

export type PublicContactEmail = {
  id: PublicContactEmailId;
  address: string;
};

export type PublicContactResponse = {
  emails: PublicContactEmail[];
};

function buildPublicContactEmails(
  owner: SiteOwnerProfile,
): PublicContactEmail[] {
  const showCorporate =
    owner.contactEmail &&
    owner.contactEmail.trim().toLowerCase() !== owner.email.toLowerCase();

  if (showCorporate) {
    return [
      { id: 'corporate', address: owner.publicEmail },
      { id: 'personal', address: owner.email },
    ];
  }

  return [{ id: 'corporate', address: owner.publicEmail }];
}

export async function GET() {
  const owner = await getSiteOwner();

  if (!owner) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const body: PublicContactResponse = {
    emails: buildPublicContactEmails(owner),
  };
  return NextResponse.json(body);
}
