/** Herkese açık verinin etiketleri; içerik değişince `revalidate-public` bunları düşürür. */
export const PUBLIC_CACHE_TAGS = {
  blogs: 'published-blogs',
  projects: 'published-projects',
  tags: 'blog-tags',
  categories: 'blog-categories',
  languages: 'active-languages',
  siteOwner: 'site-owner',
  siteResume: 'site-resume',
  siteSnippets: 'site-snippets',
} as const;
