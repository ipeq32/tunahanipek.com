import { revalidatePath, revalidateTag } from 'next/cache';

import { locales } from '@/config';
import { PUBLIC_CACHE_TAGS } from '@/lib/data/public-cache-tags';

/**
 * Herkese açık sayfalar içerik değişene kadar önbellekte kalır; bu dosya
 * onları düşüren tek yerdir. Bir etiketi okuyan bütün sayfalar (ana sayfa,
 * listeler, site haritası, besleme) etiketle birlikte yenilenir.
 *
 * `revalidatePath` adres çubuğundaki yolu değil dosya yolunu ister:
 * `/tr/proje/x` değil `/tr/project/x`.
 */
function expireTags(...tags: string[]): void {
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }
}

function revalidateDetailPage(section: 'blog' | 'project', id: string): void {
  for (const locale of locales) {
    revalidatePath(`/${locale}/${section}/${id}`);
  }
}

/** Yazı eklendi, değişti ya da silindi. */
export function revalidateBlog(blogId: string): void {
  expireTags(
    PUBLIC_CACHE_TAGS.blogs,
    PUBLIC_CACHE_TAGS.tags,
    PUBLIC_CACHE_TAGS.categories,
  );
  revalidateDetailPage('blog', blogId);
}

/** Yorum onayı, yanıtı ya da tepkisi: yalnızca o yazının sayfası. */
export function revalidateBlogComments(blogId: string): void {
  revalidateDetailPage('blog', blogId);
}

/** Yazar adı, fotoğrafı ya da rolü bütün yazılarda görünür. */
export function revalidateBlogAuthors(): void {
  expireTags(PUBLIC_CACHE_TAGS.blogs);
  revalidatePath('/[locale]/(main)/blog/[id]', 'page');
}

/** Projelerin sırası değişti. */
export function revalidateProjectList(): void {
  expireTags(PUBLIC_CACHE_TAGS.projects);
}

/** Proje eklendi, değişti ya da silindi. */
export function revalidateProject(projectId: string): void {
  revalidateProjectList();
  revalidateDetailPage('project', projectId);
}

export function revalidateSiteOwner(): void {
  expireTags(PUBLIC_CACHE_TAGS.siteOwner);
}

export function revalidateSiteResume(): void {
  expireTags(PUBLIC_CACHE_TAGS.siteResume);
}

export function revalidateSiteSnippets(): void {
  expireTags(PUBLIC_CACHE_TAGS.siteSnippets);
}
