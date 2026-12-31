const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

/** HTML kaçışlarını (`&amp;`, `&#x27;`) düz metin karakterine çevirir. */
export function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&#(x[0-9a-f]+|\d+);/gi, (match, code: string) => {
      const point = /^x/i.test(code)
        ? Number.parseInt(code.slice(1), 16)
        : Number.parseInt(code, 10);
      return point > 0 && point <= 0x10ffff
        ? String.fromCodePoint(point)
        : match;
    })
    .replace(/&([a-z]+);/gi, (match, name: string) => ENTITIES[name] ?? match);
}
