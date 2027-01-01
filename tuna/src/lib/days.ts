import type { Signal } from './signal';

/** Bir kutunun tonu, o günkü katkının geçtiği son eşiğe göre seçilir. */
export const LEVELS = [1, 10, 30, 100];

const STEP = 10;
const SIZE = 8.6;

const daysIn = (year: number) => (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 864e5;
const firstWeekday = (year: number) => (new Date(Date.UTC(year, 0, 1)).getUTCDay() + 6) % 7;
const columns = (year: number) => Math.ceil((daysIn(year) + firstWeekday(year)) / 7);

/** Her ton tek bir çizim yoludur; 365 ayrı öğe yerine en çok beş öğe olur. */
export function dayPaths(year: number, signal: Signal | null) {
  const offset = firstWeekday(year);
  const paths = ['', '', '', '', ''];
  for (let day = 0; day < daysIn(year); day++) {
    const count = signal?.days[day] ?? 0;
    const slot = day + offset;
    paths[LEVELS.filter((from) => count >= from).length] += `M${Math.floor(slot / 7) * STEP} ${(slot % 7) * STEP}h${SIZE}v${SIZE}h-${SIZE}z`;
  }
  return paths;
}

/**
 * Izgaranın çizilecek parçaları: geniş ekranda yılın tamamı, dar ekranda alt
 * alta iki yarı. Ay adı, ayın ilk gününün bulunduğu haftanın üstüne gelir.
 */
export function gridParts(year: number) {
  const starts = Array.from({ length: 12 }, (_, month) => {
    const day = (Date.UTC(year, month, 1) - Date.UTC(year, 0, 1)) / 864e5;
    return Math.floor((day + firstWeekday(year)) / 7);
  });
  const part = (from: number, to: number, months: number[]) => ({
    viewBox: `${from * STEP} 0 ${(to - from) * STEP - (STEP - SIZE)} ${7 * STEP - (STEP - SIZE)}`,
    ticks: months.map((month) => ({ month, left: (((starts[month] - from) / (to - from)) * 100).toFixed(2) })),
  });
  const end = columns(year);
  const months = [...starts.keys()];
  return { whole: part(0, end, months), halves: [part(0, starts[6], months.slice(0, 6)), part(starts[6], end, months.slice(6))] };
}
