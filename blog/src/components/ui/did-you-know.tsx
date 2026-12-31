import { Lightbulb } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { RotatingTerminalText } from '@/components/ui/rotating-terminal-text';
import type { Locale } from '@/i18n/request';
import { pickSnippetLines } from '@/lib/site-snippets';

type DidYouKnowProps = {
  locale: Locale;
  variant?: 'card' | 'inline';
  size?: 'sm' | 'lg';
  className?: string;
};

export async function DidYouKnow({
  locale,
  variant = 'card',
  size = 'lg',
  className,
}: DidYouKnowProps) {
  const t = await getTranslations({ locale, namespace: 'Tips' });
  const lines = await pickSnippetLines(
    locale,
    'TIP',
    t.raw('items') as string[],
  );

  return (
    <RotatingTerminalText
      lines={lines}
      variant={variant}
      size={size}
      fileName="~/did-you-know.md"
      label={t('label')}
      icon={<Lightbulb />}
      intervalMs={9000}
      className={className}
    />
  );
}
