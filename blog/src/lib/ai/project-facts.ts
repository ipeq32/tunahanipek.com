function normalize(value: string): string {
  return value.toLocaleLowerCase('en').replace(/[^\p{L}\p{N}]/gu, '');
}

/** Bir başlığın altındaki liste maddelerini süzer; madde kalmazsa başlığı da siler. */
function filterSectionItems(
  markdown: string,
  heading: string,
  keep: (item: string) => boolean
): string {
  const lines = markdown.split('\n');
  const start = lines.findIndex(
    (line) => /^#{1,6}\s/.test(line) && normalize(line) === normalize(heading)
  );
  if (start === -1) return markdown;

  const next = lines.findIndex(
    (line, index) => index > start && /^#{1,6}\s/.test(line)
  );
  const end = next === -1 ? lines.length : next;
  const section = lines.slice(start + 1, end).filter((line) => {
    const item = line.match(/^\s*[-*+]\s+(.+)$/)?.[1];
    return !item || keep(item);
  });
  const kept = section.some((line) => line.trim())
    ? [lines[start], ...section]
    : [];

  return [...lines.slice(0, start), ...kept, ...lines.slice(end)]
    .join('\n')
    .trim();
}

/**
 * Teknoloji listesinden kaynaklarda geçmeyen adları siler. Kural "tahmin etme"
 * dese de modeller sık kullanılan teknolojileri listeye ekleyebiliyor; ziyaretçi
 * yanlış bilgiyi ayırt edemez.
 */
export function dropUnsupportedTechnologies(
  markdown: string,
  heading: string,
  sources: string
): string {
  const known = normalize(sources);
  return filterSectionItems(markdown, heading, (item) => {
    const name = normalize(item.split(/:|\s[–—-]\s/)[0]);
    return name.length > 0 && known.includes(name);
  });
}

/** Biri diğerini içeriyorsa ve uzunlukları yakınsa aynı şeyi söylüyorlardır. */
function isSameThing(a: string, b: string): boolean {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return long.includes(short) && short.length / long.length >= 0.6;
}

/**
 * İşletmenin sattığı hizmetleri ("boru değişimi") yazılımın özellikleri
 * arasından siler. Hizmet adlarını model ayrı bir listede verir.
 */
export function dropBusinessServices(
  markdown: string,
  heading: string,
  services: string[]
): string {
  const names = services.map(normalize).filter(Boolean);
  return filterSectionItems(
    markdown,
    heading,
    (item) => !names.some((name) => isSameThing(normalize(item), name))
  );
}
