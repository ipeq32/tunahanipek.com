import github from '../data/github.json';

type YearSignal = { total: number; weeks: number[] };

const signals: Record<string, YearSignal> = github;

/** Bütün yıllar aynı ölçekte çizilir; zayıf yıl zayıf görünür. */
const loudestWeek = Math.max(...Object.values(signals).flatMap((year) => year.weeks));

export function getSignal(year: number): YearSignal | null {
  return signals[year] ?? null;
}

function groupWeeks(weeks: number[], size: number): number[] {
  const groups: number[] = [];
  for (let i = 0; i < weeks.length; i += size) {
    groups.push(Math.max(...weeks.slice(i, i + size)));
  }
  return groups;
}

/**
 * Her atım bir haftadır (dar ekranda `size` haftanın en yükseği). Yükseklik
 * karekökle ölçeklenir: doğrusal çizilse 2026'nın yanında öbür yıllar düz
 * kalır, logaritmik çizilse yoğun haftalar birbirinden ayırt edilmez.
 */
export function ecgPath(year: number, width: number, height: number, size = 1): string {
  const base = height * 0.74;
  const signal = getSignal(year);
  if (!signal) return `M0 ${base}H${width}`;

  const beats = groupWeeks(signal.weeks, size);
  const step = width / beats.length;
  const points = beats.map((count, index) => {
    const x = index * step;
    if (count === 0) return `H${(x + step).toFixed(1)}`;
    const power = 0.08 + 0.92 * Math.sqrt(count / loudestWeek);
    const up = base * 0.92 * power;
    const at = (fraction: number, lift: number) =>
      `${(x + step * fraction).toFixed(1)} ${(base - up * lift).toFixed(1)}`;
    return [
      `L${at(0.12, 0)}`,
      `Q${at(0.2, 0.2)} ${at(0.28, 0)}`,
      `L${at(0.36, 0)}L${at(0.41, -0.1)}L${at(0.48, 1)}L${at(0.55, -0.3)}L${at(0.6, 0)}`,
      `L${at(0.68, 0)}Q${at(0.79, 0.34)} ${at(0.9, 0)}L${at(1, 0)}`,
    ].join('');
  });
  return `M0 ${base}${points.join('')}`;
}
