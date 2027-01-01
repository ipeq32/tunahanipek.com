/**
 * Panellerin verisini herkese açık kaynaklardan toplar: GitHub profilindeki
 * günlük katkılar, açık depoların dilleri ve blogun yazıları. Anahtar
 * istemez; GITHUB_TOKEN verilirse yalnızca istek sınırı genişler.
 *
 * Bir kaynak yanıt vermezse betik hata verir ve eski dosyalar yerinde kalır.
 */
import { readFile, writeFile } from 'node:fs/promises';

const USER = 'ipeq32';
const BLOG = 'https://blog.tunahanipek.com';
const FIRST_YEAR = 2020;

const file = (name) => new URL(`../src/data/${name}.json`, import.meta.url);

async function get(url, headers = {}) {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response;
}

/** Yılın her günü için bir sayı. Profil sayfası günleri haftanın gününe göre dizer. */
async function readYear(year) {
  const html = await (await get(`https://github.com/users/${USER}/contributions?from=${year}-01-01&to=${year}-12-31`)).text();
  const tips = new Map([...html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)/g)].map((m) => [m[1], m[2]]));
  const days = [...html.matchAll(/<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*\bid="([^"]+)"/g)]
    .filter(([, date]) => date.startsWith(`${year}-`))
    .sort(([, a], [, b]) => (a < b ? -1 : 1))
    .map(([, date, id]) => {
      const text = tips.get(id)?.trim() ?? '';
      const count = text.startsWith('No contributions') ? 0 : Number(/^([\d,]+) contribution/.exec(text)?.[1].replaceAll(',', ''));
      if (!Number.isInteger(count)) throw new Error(`Katkı okunamadı: ${date} "${text}"`);
      return count;
    });
  const expected = new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1 ? 366 : 365;
  if (days.length !== expected) throw new Error(`${year}: ${days.length} gün geldi`);
  return [year, days];
}

async function readGithub() {
  const now = new Date().getUTCFullYear();
  const years = Array.from({ length: now - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
  return Object.fromEntries(await Promise.all(years.map(readYear)));
}

async function readLanguages() {
  const headers = { accept: 'application/vnd.github+json', ...(process.env.GITHUB_TOKEN && { authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) };
  const repos = await (await get(`https://api.github.com/users/${USER}/repos?type=owner&per_page=100`, headers)).json();
  const own = repos.filter((repo) => !repo.fork && !repo.private);
  const sizes = await Promise.all(own.map(async (repo) => (await get(repo.languages_url, headers)).json()));
  const total = {};
  for (const size of sizes) for (const [name, bytes] of Object.entries(size)) total[name] = (total[name] ?? 0) + bytes;
  return { repos: sizes.filter((size) => Object.keys(size).length).length, bytes: Object.fromEntries(Object.entries(total).sort(([, a], [, b]) => b - a)) };
}

const decode = (text) => text.replaceAll('&quot;', '"').replaceAll('&#x27;', "'").replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');

/** Akış yalnızca son yazıları verir; eskiler önceki dosyadan, o da yoksa sayfadan okunur. */
async function readPosts() {
  const known = new Map(JSON.parse(await readFile(file('posts'), 'utf8').catch(() => '[]')).filter((post) => post.id).map((post) => [post.id, post]));
  const [feed, sitemap] = await Promise.all([get(`${BLOG}/feed.xml`), get(`${BLOG}/sitemap.xml`)].map(async (r) => (await r).text()));
  for (const [, item] of feed.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const id = /\/blog\/([0-9a-f-]{36})</.exec(item)?.[1];
    const title = /<title><!\[CDATA\[([\s\S]*?)\]\]>/.exec(item)?.[1];
    const date = new Date(/<pubDate>([^<]+)/.exec(item)?.[1] ?? NaN);
    if (id && title) known.set(id, { id, date: date.toISOString().slice(0, 10), title });
  }
  const ids = [...new Set([...sitemap.matchAll(/\/tr\/blog\/([0-9a-f-]{36})</g)].map((m) => m[1]))];
  const posts = await Promise.all(ids.map(async (id) => {
    if (known.has(id)) return known.get(id);
    const html = await (await get(`${BLOG}/tr/blog/${id}`)).text();
    const date = /"datePublished":"(\d{4}-\d{2}-\d{2})/.exec(html)?.[1];
    const title = /<title>([^<]*?)(?: \| [^<|]*)?<\/title>/.exec(html)?.[1];
    if (!date || !title) throw new Error(`Yazı okunamadı: ${id}`);
    return { id, date, title: decode(title) };
  }));
  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

const [github, languages, posts] = await Promise.all([readGithub(), readLanguages(), readPosts()]);
const line = (value) => `${JSON.stringify(value)}\n`;
await Promise.all([
  writeFile(file('github'), `{\n${Object.entries(github).map(([year, days]) => `"${year}":${JSON.stringify(days)}`).join(',\n')}\n}\n`),
  writeFile(file('languages'), line(languages)),
  writeFile(file('posts'), `[\n${posts.map((post) => JSON.stringify(post)).join(',\n')}\n]\n`),
  writeFile(file('updated'), line({ date: new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date()) })),
]);
for (const [year, days] of Object.entries(github)) console.log(year, days.reduce((a, b) => a + b, 0));
console.log(posts.length, 'yazı,', languages.repos, 'açık depo');
