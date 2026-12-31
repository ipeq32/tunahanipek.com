import { fetchBlogApi } from "@/app/_lib/blog-api";

export type PublicResume = {
  url: string;
  fileName: string;
  updatedAt: string;
};

export function fetchPublicResume(): Promise<PublicResume | null> {
  return fetchBlogApi<PublicResume>("/api/public/resume");
}
