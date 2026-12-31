'use client';

import { useTranslations } from 'next-intl';

import { Textarea } from '@/components/ui/textarea';
import {
  PROJECT_BRIEF_KEYS,
  PROJECT_BRIEF_MAX,
  type ProjectBrief,
} from '@/lib/validations/ai-settings';

type ProjectBriefFieldsProps = {
  value: ProjectBrief;
  onChange: (value: ProjectBrief) => void;
  disabled?: boolean;
};

/** Yapay zekânın site dışından bilemeyeceği bilgiler. */
export default function ProjectBriefFields({
  value,
  onChange,
  disabled,
}: ProjectBriefFieldsProps) {
  const t = useTranslations('Content.ProjectBrief');

  return (
    <div className="space-y-3 rounded-xl border border-border/50 bg-muted/15 p-4">
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">{t('title')}</p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {t('description')}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {PROJECT_BRIEF_KEYS.map((key) => (
          <div key={key} className="space-y-1.5">
            <label
              htmlFor={`project-brief-${key}`}
              className="text-xs font-medium"
            >
              {t(`${key}.label`)}
            </label>
            <Textarea
              id={`project-brief-${key}`}
              rows={2}
              maxLength={PROJECT_BRIEF_MAX}
              value={value[key] ?? ''}
              onChange={(event) =>
                onChange({ ...value, [key]: event.target.value })
              }
              disabled={disabled}
              placeholder={t(`${key}.placeholder`)}
              className="min-h-[60px]"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
