import type { Code } from '../data/status';
import { getSignal, signals } from './signal';

/** Bütün yıllar aynı ölçekte çizilir; zayıf yıl zayıf görünür. */
const loudestWeek = Math.max(...signals.flatMap(({ weeks }) => weeks));

function groupWeeks(weeks: number[], size: number): number[] {
  const groups: number[] = [];
  for (let i = 0; i < weeks.length; i += size) {
    groups.push(Math.max(...weeks.slice(i, i + size)));
  }
  return groups;
}

/** Tek atım: P dalgası, QRS dikeni ve T dalgası. */
function beat(x: number, step: number, base: number, up: number): string {
  const at = (fraction: number, lift: number) => `${(x + step * fraction).toFixed(1)} ${(base - up * lift).toFixed(1)}`;
  return [
    `L${at(0.12, 0)}`,
    `Q${at(0.2, 0.2)} ${at(0.28, 0)}`,
    `L${at(0.36, 0)}L${at(0.41, -0.1)}L${at(0.48, 1)}L${at(0.55, -0.3)}L${at(0.6, 0)}`,
    `L${at(0.68, 0)}Q${at(0.79, 0.34)} ${at(0.9, 0)}L${at(1, 0)}`,
  ].join('');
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
    return beat(x, step, base, base * 0.92 * (0.08 + 0.92 * Math.sqrt(count / loudestWeek)));
  });
  return `M0 ${base}${points.join('')}`;
}

/** Durum kodlarının çizgisi: her arızanın kendi ritmi var. */
export function statusPath(code: Code, width: number, height: number, beats: number): string {
  const base = height * 0.74;
  const row = (count: number, lift: (i: number) => number, until = width) =>
    `M0 ${base}${Array.from({ length: count }, (_, i) => beat((i * until) / count, until / count, base, base * lift(i))).join('')}`;

  switch (code) {
    case '404': // Birkaç atımdan sonra kablo çıkar.
      return `${row(Math.ceil(beats / 3), () => 0.66, width * 0.36)}H${width}`;
    case '418':
      return row(Math.ceil(beats / 2), () => 0.42);
    case '429':
      return row(beats * 3, (i) => 0.74 + 0.1 * Math.sin(i * 1.7));
    case '451':
      return row(beats, () => 0.7);
    case '500': {
      const steps = beats * 9;
      const noise = (i: number) => Math.sin(i * 12.9898) * 0.5 + Math.sin(i * 4.1414) * 0.3 + Math.sin(i * 0.37) * 0.2;
      return `M0 ${base}${Array.from({ length: steps }, (_, i) => `L${(((i + 1) * width) / steps).toFixed(1)} ${(height * (0.52 + 0.4 * noise(i + 1))).toFixed(1)}`).join('')}`;
    }
  }
}
