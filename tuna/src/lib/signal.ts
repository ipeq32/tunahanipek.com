import github from '../data/github.json';

const DAY = 864e5;
const years: Record<string, number[]> = github;

export type Signal = {
  year: number;
  total: number;
  /** Yılın ilk gününden başlayarak günlük katkı. */
  days: number[];
  /** Pazartesiden başlayan haftaların toplamı; ilk ve son hafta eksik olabilir. */
  weeks: number[];
  /** Pazartesiden pazara, haftanın her gününün yıllık toplamı. */
  weekdays: number[];
  /** 1 Ocak'ın haftadaki sırası, pazartesi 0. */
  offset: number;
  best: { date: Date; count: number };
};

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

function read(year: number, days: number[]): Signal {
  const first = Date.UTC(year, 0, 1);
  const offset = (new Date(first).getUTCDay() + 6) % 7;
  const weeks = Array<number>(Math.ceil((days.length + offset) / 7)).fill(0);
  const weekdays = Array<number>(7).fill(0);
  days.forEach((count, index) => {
    weeks[Math.floor((index + offset) / 7)] += count;
    weekdays[(index + offset) % 7] += count;
  });
  const count = Math.max(...days);
  return { year, total: sum(days), days, weeks, weekdays, offset, best: { date: new Date(first + days.indexOf(count) * DAY), count } };
}

export const signals = Object.entries(years).map(([year, days]) => read(Number(year), days));

export const getSignal = (year: number) => signals.find((signal) => signal.year === year) ?? null;
