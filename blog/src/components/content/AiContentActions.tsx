'use client';

import { Loader2, Sparkles } from 'lucide-react';
import { Link } from '@/navigation';
import { useSession } from 'next-auth/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useAiStatus } from '@/hooks/use-ai-status';
import { hasUserPermission } from '@/lib/auth-roles';
import { PERMISSIONS } from '@/lib/auth/permissions';
import type { LanguageDto } from '@/lib/languages';
import {
  canExpandBlogTranslation,
  canExpandProjectTranslation,
  isBlogTranslationFilled,
  isProjectTranslationFilled,
} from '@/lib/translation-form-utils';
import { isUsableExternalUrl, normalizeExternalUrl } from '@/lib/validations/url-field';
import {
  hasSiteAuthCredentials,
  type SiteAuthCredentials,
} from '@/lib/validations/site-auth';
import type { ProjectBrief } from '@/lib/validations/ai-settings';
import { SiteAuthDialog } from '@/components/project/SiteAuthDialog';
import { cn } from '@/lib/utils';

type BlogFields = {
  title?: string;
  content?: string;
  summary?: string;
};

type ProjectFields = {
  title?: string;
  description?: string;
};

type AiContentActionsProps =
  | {
      contentType: 'blog';
      activeLanguage: string;
      languages: LanguageDto[];
      activeFields: BlogFields;
      allTranslations: Record<string, BlogFields>;
      disabled?: boolean;
      onApply: (fields: BlogFields) => void;
    }
  | {
      contentType: 'project';
      activeLanguage: string;
      languages: LanguageDto[];
      activeFields: ProjectFields;
      allTranslations: Record<string, ProjectFields>;
      projectUrl?: string;
      projectBrief?: ProjectBrief;
      siteAuthCredentials?: SiteAuthCredentials;
      onSiteAuthCredentialsChange?: (credentials: SiteAuthCredentials) => void;
      disabled?: boolean;
      onApply: (fields: ProjectFields) => void;
    };

function toAiRequestFields(
  contentType: 'blog' | 'project',
  fields: BlogFields | ProjectFields,
): BlogFields | ProjectFields {
  if (contentType === 'blog') {
    const blogFields = fields as BlogFields;
    return {
      ...(blogFields.title?.trim() && { title: blogFields.title }),
      ...(blogFields.content?.trim() && { content: blogFields.content }),
      ...(blogFields.summary?.trim() && { summary: blogFields.summary }),
    };
  }

  const projectFields = fields as ProjectFields;
  return {
    ...(projectFields.title?.trim() && { title: projectFields.title }),
    ...(projectFields.description?.trim() && {
      description: projectFields.description,
    }),
  };
}

function findSourceLanguage(
  languages: LanguageDto[],
  activeLanguage: string,
  allTranslations: Record<string, BlogFields | ProjectFields>,
  contentType: 'blog' | 'project',
): string | null {
  for (const language of languages) {
    if (language.code === activeLanguage) continue;
    const fields = allTranslations[language.code];
    if (!fields) continue;

    const filled =
      contentType === 'blog'
        ? isBlogTranslationFilled(fields as BlogFields)
        : isProjectTranslationFilled(fields as ProjectFields);

    if (filled) {
      return language.code;
    }
  }

  return null;
}

export default function AiContentActions(props: AiContentActionsProps) {
  const t = useTranslations('Content.Ai');
  const tAuth = useTranslations('Content.SiteAuth');
  const { data: session } = useSession();
  const { available, loading: statusLoading } = useAiStatus();
  const canManageAiSettings = hasUserPermission(
    session?.user?.permissions,
    PERMISSIONS['ai:settings-read'],
    session?.user?.email
  );
  const [busyAction, setBusyAction] = useState<'translate' | 'expand' | null>(
    null,
  );
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authHints, setAuthHints] = useState<string[]>([]);
  const [pendingAction, setPendingAction] = useState<'expand' | null>(null);

  const sourceLanguage = findSourceLanguage(
    props.languages,
    props.activeLanguage,
    props.allTranslations,
    props.contentType,
  );

  const activeFilled =
    props.contentType === 'blog'
      ? isBlogTranslationFilled(props.activeFields as BlogFields)
      : isProjectTranslationFilled(props.activeFields as ProjectFields);

  const canTranslate = Boolean(sourceLanguage) && !activeFilled;

  const canExpand =
    props.contentType === 'blog'
      ? canExpandBlogTranslation(props.activeFields as BlogFields)
      : canExpandProjectTranslation(
          props.activeFields as ProjectFields,
          props.projectUrl,
        );

  const usesSiteContext =
    props.contentType === 'project' && isUsableExternalUrl(props.projectUrl);

  async function runAction(
    action: 'translate' | 'expand',
    credentialsOverride?: SiteAuthCredentials,
  ) {
    setBusyAction(action);

    try {
      const sourceFields =
        action === 'translate' && sourceLanguage
          ? props.allTranslations[sourceLanguage]
          : props.activeFields;

      const authCredentials =
        credentialsOverride ??
        (props.contentType === 'project' ? props.siteAuthCredentials : undefined);

      const body = {
        action,
        contentType: props.contentType,
        sourceLanguage:
          action === 'translate' ? sourceLanguage! : props.activeLanguage,
        targetLanguage:
          action === 'translate' ? props.activeLanguage : undefined,
        fields: toAiRequestFields(props.contentType, sourceFields),
        ...(props.contentType === 'project' &&
          props.projectUrl?.trim() && {
            projectUrl: normalizeExternalUrl(props.projectUrl) ?? props.projectUrl.trim(),
          }),
        ...(props.contentType === 'project' &&
          action === 'expand' && { projectBrief: props.projectBrief }),
        ...(props.contentType === 'project' &&
          hasSiteAuthCredentials(authCredentials) && {
            authCredentials,
          }),
      };

      const res = await fetch('/api/ai/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const json = (await res.json()) as {
        data?:
          | (BlogFields & ProjectFields)
          | { status: 'requires_auth'; hints: string[] };
        error?: string;
      };

      if (
        res.status === 401 &&
        json.data &&
        'status' in json.data &&
        json.data.status === 'requires_auth'
      ) {
        setAuthHints(json.data.hints);
        setPendingAction(action === 'expand' ? 'expand' : null);
        setAuthDialogOpen(true);
        if (json.data.hints.includes('login_failed')) {
          toast.error(tAuth('loginFailed'));
        }
        return;
      }

      if (!res.ok) {
        toast.error(
          json.error ??
            (action === 'translate' ? t('translateError') : t('expandError')),
        );
        return;
      }

      if (json.data && !('status' in json.data)) {
        setAuthDialogOpen(false);
        setPendingAction(null);
        props.onApply(json.data);
        toast.success(
          action === 'translate' ? t('translateSuccess') : t('expandSuccess'),
        );
      }
    } catch {
      toast.error(
        action === 'translate' ? t('translateError') : t('expandError'),
      );
    } finally {
      setBusyAction(null);
    }
  }

  async function handleAuthLogin(credentials: SiteAuthCredentials) {
    if (props.contentType === 'project') {
      props.onSiteAuthCredentialsChange?.(credentials);
    }

    if (pendingAction === 'expand') {
      await runAction('expand', credentials);
    }
  }

  if (statusLoading) {
    return null;
  }

  if (!available) {
    return (
      <div className="rounded-xl border border-border/50 bg-muted/20 px-4 py-3 text-sm text-muted-foreground">
        <p>
          {t('notConfigured')}{' '}
          {canManageAiSettings && (
            <Link href="/setting" className="font-medium text-teal-600 underline">
              {t('openSettings')}
            </Link>
          )}
        </p>
        {!canManageAiSettings && (
          <p className="mt-1 text-xs">{t('notConfiguredContactAdmin')}</p>
        )}
      </div>
    );
  }

  if (!canTranslate && !canExpand) {
    return null;
  }

  const targetLanguageName =
    props.languages.find((l) => l.code === props.activeLanguage)?.name ??
    props.activeLanguage;

  return (
    <div
      className={cn(
        'flex flex-col gap-2 rounded-xl border border-violet-500/20',
        'bg-gradient-to-r from-violet-500/5 to-indigo-500/5 px-4 py-3',
      )}
    >
      <p className="text-xs font-medium text-violet-700 dark:text-violet-300">
        {t('cardTitle')}
      </p>
      {usesSiteContext && canExpand && (
        <p className="text-xs text-muted-foreground">{t('expandWithSiteHint')}</p>
      )}
      <div className="flex flex-wrap gap-2">
        {canTranslate && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={props.disabled || busyAction !== null}
            onClick={() => void runAction('translate')}
            className="border-violet-500/30 bg-background/60"
          >
            {busyAction === 'translate' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {t('translateButton', { language: targetLanguageName })}
          </Button>
        )}
        {canExpand && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={props.disabled || busyAction !== null}
            onClick={() => void runAction('expand')}
            className="border-violet-500/30 bg-background/60"
          >
            {busyAction === 'expand' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {t('expandButton')}
          </Button>
        )}
      </div>

      {props.contentType === 'project' && (
        <SiteAuthDialog
          open={authDialogOpen}
          onOpenChange={setAuthDialogOpen}
          hints={authHints}
          initialCredentials={props.siteAuthCredentials}
          loading={busyAction === 'expand'}
          onLogin={handleAuthLogin}
        />
      )}
    </div>
  );
}
