export type BlogTopic = { name: string; posts: number };

/** Çok yazılı konu önce; eşitlikte alfabetik. */
export function sortTopics(topics: BlogTopic[]): BlogTopic[] {
  return [...topics].sort(
    (a, b) => b.posts - a.posts || a.name.localeCompare(b.name, 'tr'),
  );
}
