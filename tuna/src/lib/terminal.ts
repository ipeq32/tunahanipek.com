import { log, repos } from '../data/career';
import { YEARS, eras, links, projects, ui, type Locale, type Year } from '../data/content';
import { statuses, type Code } from '../data/status';
import { getSignal, signals, type Signal } from './signal';

/**
 * `curl tuna.hn` ile görünen metin sürümü. Yazı rengini terminale bırakır,
 * yalnızca soluk ve vurgu tonlarını ayarlar; açık ve koyu zeminde okunur.
 */
const paint = (code: string) => (text: string) => (text ? `\x1b[${code}m${text}\x1b[0m` : '');
const bold = paint('1');
const dim = paint('2');
const accent = paint('38;5;173');

const WIDTH = 76;
const BLOCKS = ' ▁▂▃▄▅▆▇█';

const text = {
  tr: {
    pulse: 'Kod nabzı',
    weeks: 'Her sütun bir hafta, pazartesiden başlar. Yükseklik karekök ölçekli.',
    years: 'Yıllara göre GitHub katkısı',
    log: 'Nöbet defteri',
    devices: 'Bağlı cihazlar',
    repos: 'Açık depolar',
    other: 'Başka bir yıl',
    language: 'English',
    monitor: 'Monitörün kendisi',
    back: 'Ana ekran',
  },
  en: {
    pulse: 'Code pulse',
    weeks: 'One column is one week, starting on Monday. Square-root scale.',
    years: 'GitHub contributions by year',
    log: 'Shift log',
    devices: 'Connected devices',
    repos: 'Open repositories',
    other: 'Another year',
    language: 'Türkçe',
    monitor: 'The monitor itself',
    back: 'Main screen',
  },
} satisfies Record<Locale, Record<string, string>>;

function wrap(value: string, width = WIDTH): string[] {
  const lines = [''];
  for (const word of value.split(' ')) {
    const line = lines[lines.length - 1];
    if (line && line.length + 1 + word.length > width) lines.push(word);
    else lines[lines.length - 1] = line ? `${line} ${word}` : word;
  }
  return lines;
}

/** Ad sütunu ve sağında, kendi sütununda satır atlayan açıklama. */
const rows = (items: [string, string][], gap: number) =>
  items.flatMap(([name, value]) => wrap(value, WIDTH - gap).map((line, i) => `${i ? ' '.repeat(gap) : bold(name.padEnd(gap))}${line}`));

function chart(signal: Signal | null, height = 5): string[] {
  const weeks = signal?.weeks ?? Array<number>(53).fill(0);
  const top = Math.max(...signals.flatMap((item) => item.weeks));
  const levels = weeks.map((count) => (count ? Math.max(1, Math.round(Math.sqrt(count / top) * height * 8)) : 0));
  return Array.from({ length: height }, (_, row) => {
    const floor = (height - 1 - row) * 8;
    return levels.map((level) => (level === 0 && floor === 0 ? '_' : BLOCKS[Math.min(8, Math.max(0, level - floor))])).join('').trimEnd();
  }).filter(Boolean);
}

const frame = (lines: string[]) => `\n${lines.map((line) => (line ? `  ${line}` : '')).join('\n')}\n`;

export function monitorText(locale: Locale, year: Year): string {
  const t = text[locale];
  const number = new Intl.NumberFormat(locale);
  const month = new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' });
  const signal = getSignal(year);
  const era = eras[year];
  const top = Math.max(...signals.map(({ total }) => total));
  const address = locale === 'tr' ? 'tuna.hn' : 'tuna.hn/en';

  return frame([
    bold(ui[locale].title),
    dim(ui[locale].role),
    '',
    `${bold(`${t.pulse} ${year}`)}   ${signal ? `${accent(number.format(signal.total))} ${ui[locale].unit}` : accent(ui[locale].noSignal)}`,
    ...chart(signal),
    dim(t.weeks),
    ...wrap(era.alarm[locale], WIDTH - 2).map((line, i) => `${i ? ' ' : accent('●')} ${line}`),
    '',
    bold(era.title[locale]),
    ...wrap(era.note[locale]),
    '',
    bold(t.years),
    ...signals.map(({ year: each, total }) => {
      const line = `${each}  ${number.format(total).padStart(6)}  ${'█'.repeat(Math.max(1, Math.round(Math.sqrt(total / top) * 40)))}`;
      return each === year ? accent(line) : line;
    }),
    ...wrap(ui[locale].honest).map(dim),
    '',
    bold(t.log),
    ...rows(log.map(({ at, text: entry }) => [at.length === 4 ? at : month.format(new Date(`${at}-01T00:00:00Z`)), entry[locale]]), 11),
    '',
    bold(t.devices),
    ...rows(projects.map((project) => [project.name, project.text[locale]]), 15),
    '',
    bold(t.repos),
    ...rows(repos.map((repo) => [repo.name, `${repo.text[locale]} github.com/ipeq32/${repo.slug}`]), 15),
    '',
    ...rows(links.map((link) => [link.name[locale], link.text]), 15),
    '',
    ...wrap(`${t.other}: ${YEARS.filter((each) => each !== year).map((each) => `${address}/${each}`).join(', ')}`).map((line) => line.replace(`${t.other}:`, dim(`${t.other}:`))),
    `${dim(`${t.language}:`)} curl ${locale === 'tr' ? 'tuna.hn/en' : 'tuna.hn'}`,
    `${dim(`${t.monitor}:`)} https://${address}`,
  ]);
}

export function statusText(locale: Locale, code: Code): string {
  const t = text[locale];
  const status = statuses[code];
  return frame([
    `${accent(code)}  ${bold(status.title[locale])}`,
    dim(status.name[locale]),
    '',
    ...wrap(status.text[locale]),
    `${accent('●')} ${status.hint[locale]}`,
    '',
    `${dim(`${t.back}:`)} curl ${locale === 'tr' ? 'tuna.hn' : 'tuna.hn/en'}`,
  ]);
}
