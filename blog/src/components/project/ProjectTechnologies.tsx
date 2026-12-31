import { cn } from '@/lib/utils';

type ProjectTechnologiesProps = {
  technologies: string[];
  /** Liste adı; ekran okuyucu için. */
  label: string;
  max?: number;
  className?: string;
};

export default function ProjectTechnologies({
  technologies,
  label,
  max,
  className,
}: ProjectTechnologiesProps) {
  if (technologies.length === 0) return null;
  const shown = max ? technologies.slice(0, max) : technologies;
  const hidden = technologies.length - shown.length;

  return (
    <ul aria-label={label} className={cn('flex flex-wrap gap-1.5', className)}>
      {shown.map((technology) => (
        <li
          key={technology}
          className="rounded-md border border-border/60 bg-muted/50 px-2 py-0.5 text-xs font-medium text-muted-foreground"
        >
          {technology}
        </li>
      ))}
      {hidden > 0 && (
        <li className="px-1 py-0.5 text-xs font-medium text-muted-foreground">
          +{hidden}
        </li>
      )}
    </ul>
  );
}
