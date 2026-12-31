import { site } from "@/app/_content/site";
import { fetchBlogApi } from "@/app/_lib/blog-api";

export type PublicContactEmail = {
  id: "corporate" | "personal";
  address: string;
};

export type PublicContact = {
  emails: PublicContactEmail[];
};

function fallbackContact(): PublicContact {
  return {
    emails: site.emails.map((email) => ({
      id: email.id,
      address: email.address,
    })),
  };
}

export async function fetchPublicContact(): Promise<PublicContact> {
  const contact = await fetchBlogApi<PublicContact>("/api/public/contact");
  return contact?.emails?.length ? contact : fallbackContact();
}
