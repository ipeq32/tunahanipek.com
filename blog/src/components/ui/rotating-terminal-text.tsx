'use client';

import { type ReactNode, useEffect, useState } from 'react';
import { TerminalCard, TerminalCursor } from '@/components/ui/terminal-card';
import { cn } from '@/lib/utils';

const TRANSITION_MS = 350;

const pickRandomIndex = (length: number, exclude: number): number => {
  if (length <= 1) return 0;

  let next = exclude;
  while (next === exclude) {
    next = Math.floor(Math.random() * length);
  }

  return next;
};

type CardSize = 'sm' | 'lg';

const SIZE_STYLES: Record<
  CardSize,
  { body: string; code: string; prompt: string; minH: string; padding: string }
> = {
  sm: {
    body: 'text-[13px]',
    code: '[&_code]:text-[12px]',
    prompt: 'text-sm',
    minH: 'min-h-[3rem]',
    padding: '',
  },
  lg: {
    body: 'text-sm md:text-base',
    code: '[&_code]:text-[13px]',
    prompt: 'text-sm md:text-base',
    minH: 'min-h-[4rem]',
    padding: 'px-4 py-4',
  },
};

type RotatingTerminalTextProps = {
  lines: string[];
  variant?: 'card' | 'inline';
  size?: CardSize;
  fileName?: string;
  label?: string;
  prompt?: string;
  /** `<Ghost />` gibi hazır öge: sunucu bileşeni ikonun kendisini gönderemez. */
  icon?: ReactNode;
  intervalMs?: number;
  className?: string;
};

export function RotatingTerminalText({
  lines,
  variant = 'card',
  size = 'sm',
  fileName,
  label,
  prompt = '#',
  icon,
  intervalMs = 6000,
  className,
}: RotatingTerminalTextProps) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // SSR'da 0. satır görünmez (opacity-0) render edilir; mount olunca
    // rastgele bir satır seçilip görünür kılınır. Böylece hydration
    // uyumsuzluğu da, 0. satırın kısa süreli görünmesi de engellenir.
    setMounted(true);

    if (lines.length <= 1) return;

    setIndex(Math.floor(Math.random() * lines.length));

    let transitionTimeout: ReturnType<typeof setTimeout>;

    const interval = setInterval(() => {
      setVisible(false);
      transitionTimeout = setTimeout(() => {
        setIndex((prev) => pickRandomIndex(lines.length, prev));
        setVisible(true);
      }, TRANSITION_MS);
    }, intervalMs);

    return () => {
      clearInterval(interval);
      clearTimeout(transitionTimeout);
    };
  }, [lines.length, intervalMs]);

  const text = (
    <span
      dangerouslySetInnerHTML={{ __html: lines[index] ?? '' }}
      className={cn(
        'inline transition-opacity duration-300 ease-out',
        mounted && visible ? 'opacity-100' : 'opacity-0',
      )}
      aria-live="polite"
    />
  );

  if (variant === 'inline') {
    return (
      <p
        className={cn(
          'flex items-center justify-center gap-2 font-mono text-xs text-muted-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[11px] [&_code]:text-teal-600 dark:[&_code]:text-teal-400',
          className,
        )}
      >
        {icon && (
          <span
            className="shrink-0 text-teal-500 [&_svg]:h-3.5 [&_svg]:w-3.5"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        {text}
      </p>
    );
  }

  const s = SIZE_STYLES[size];

  return (
    <TerminalCard fileName={fileName} className={className} bodyClassName={s.padding}>
      {(label || icon) && (
        <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-teal-400 [&_svg]:h-3.5 [&_svg]:w-3.5">
          {icon}
          {label}
        </div>
      )}
      <div className={cn('flex items-start gap-2', s.minH)}>
        <span
          className={cn('select-none pt-px font-mono text-teal-400', s.prompt)}
          aria-hidden="true"
        >
          {prompt}
        </span>
        <p
          className={cn(
            'font-mono leading-relaxed text-slate-100 [&_code]:rounded [&_code]:bg-white/10 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-teal-300',
            s.body,
            s.code,
          )}
        >
          {text}
          {mounted && <TerminalCursor />}
        </p>
      </div>
    </TerminalCard>
  );
}
