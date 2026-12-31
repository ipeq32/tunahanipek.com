import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Link } from '@/navigation';

type SectionHeadingProps = {
  title: string;
  description?: ReactNode;
  link?: { href: '/blog' | '/project' | '/about-me'; label: string };
};

export function SectionHeading({
  title,
  description,
  link,
}: SectionHeadingProps) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {link ? (
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="shrink-0 text-teal-700 hover:bg-teal-500/10 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
        >
          <Link href={link.href}>
            {link.label}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </Button>
      ) : null}
    </div>
  );
}
