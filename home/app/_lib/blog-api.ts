import { getBlogApiBase } from "@/app/_lib/blog-urls";

/**
 * Blogdan gelen veri (e-posta, CV) seyrek değişir. Sık sormak blogun
 * veritabanını boşuna uyanık tutar; `[locale]/page.tsx` ile aynı süre.
 */
const REVALIDATE_SECONDS = 21_600;

/** Kayıt yoksa null döner. */
export async function fetchBlogApi<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${getBlogApiBase()}${path}`, {
      next: { revalidate: REVALIDATE_SECONDS },
    });

    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Blog API ${path}: ${res.status}`);
    return (await res.json()) as T;
  } catch (error) {
    // Canlıda hata iletilir: Next.js o zaman son sağlam sayfayı sunmayı
    // sürdürür. Derleme ve geliştirme ise blog kapalıyken de çalışmalıdır.
    const isServing =
      process.env.NODE_ENV === "production" &&
      process.env.NEXT_PHASE !== "phase-production-build";
    if (isServing) throw error;
    return null;
  }
}
