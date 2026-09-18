'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  BadgeCheck,
  FileDown,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import PdfUpload from '@/components/upload/PdfUpload';
import { useUploadCleanup } from '@/components/upload/use-upload-cleanup';
import { ContentCard } from '@/components/layout/content-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { buildAdminResumePreviewSrc } from '@/lib/resume-preview-url';

export type ResumeItem = {
  id: string;
  label: string;
  url: string;
  fileName: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

type ResumeListResponse = {
  data: { resumes: ResumeItem[]; defaultId: string | null };
};

function ensurePdfFileName(name: string): string {
  const trimmed = name.trim() || 'resume.pdf';
  return trimmed.toLowerCase().endsWith('.pdf') ? trimmed : `${trimmed}.pdf`;
}

function SectionHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-300">
        <FileText className="h-5 w-5" />
      </span>
      <div>
        <h2 className="text-lg font-semibold leading-tight tracking-tight">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

type ResumeCardProps = {
  resume: ResumeItem;
  busy: boolean;
  onSetDefault: (id: string) => Promise<void>;
  onUpdate: (
    id: string,
    data: { label?: string; url?: string; fileName?: string }
  ) => Promise<boolean>;
  onDelete: (id: string) => Promise<void>;
  cleanup: ReturnType<typeof useUploadCleanup>;
};

function ResumeCard({
  resume,
  busy,
  onSetDefault,
  onUpdate,
  onDelete,
  cleanup,
}: ResumeCardProps) {
  const t = useTranslations('Settings');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [draftLabel, setDraftLabel] = useState(resume.label);
  const [draftUrl, setDraftUrl] = useState(resume.url);
  const [draftFileName, setDraftFileName] = useState(resume.fileName);

  const startEdit = () => {
    setDraftLabel(resume.label);
    setDraftUrl(resume.url);
    setDraftFileName(resume.fileName);
    setEditing(true);
  };

  const cancelEdit = () => {
    if (draftUrl && draftUrl !== resume.url) {
      cleanup.release(draftUrl);
    }
    setEditing(false);
  };

  const hasChanges =
    draftLabel.trim() !== resume.label ||
    draftUrl !== resume.url ||
    draftFileName !== resume.fileName;

  const handleSave = async () => {
    if (!draftLabel.trim()) {
      toast.error(t('resumeAddNoLabel'));
      return;
    }
    if (!draftUrl) {
      toast.error(t('resumeNoFile'));
      return;
    }

    setSaving(true);
    const ok = await onUpdate(resume.id, {
      label: draftLabel.trim(),
      url: draftUrl,
      fileName: ensurePdfFileName(draftFileName),
    });
    setSaving(false);

    if (ok) {
      setEditing(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    await onDelete(resume.id);
    setDeleting(false);
    setDeleteDialogOpen(false);
  };

  const disabled = busy || saving || deleting;

  return (
    <li className="rounded-xl border border-border/60 bg-background/60 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-semibold text-foreground">
              {resume.label}
            </p>
            {resume.isDefault && (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/10 px-2 py-0.5 text-xs font-medium text-teal-700 dark:text-teal-300">
                <BadgeCheck className="h-3.5 w-3.5" />
                {t('resumeDefault')}
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {resume.fileName}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t('resumeLastUpdated', {
              date: new Date(resume.updatedAt).toLocaleString(),
            })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!resume.isDefault && (
            <Button
              type="button"
              variant="outline"
              disabled={disabled}
              onClick={() => void onSetDefault(resume.id)}
            >
              <Star className="h-4 w-4" />
              {t('resumeSetDefault')}
            </Button>
          )}

          <Dialog>
            <DialogTrigger asChild>
              <Button type="button" variant="outline" disabled={disabled}>
                {t('resumePreview')}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] max-w-4xl gap-0 overflow-hidden p-0">
              <DialogHeader className="border-b border-border/60 px-4 py-3">
                <DialogTitle className="text-base">
                  {resume.label} — {resume.fileName}
                </DialogTitle>
              </DialogHeader>
              <iframe
                src={buildAdminResumePreviewSrc(resume.url)}
                title={t('resumePreview')}
                className="h-[70vh] w-full bg-muted/30"
              />
            </DialogContent>
          </Dialog>

          {!editing ? (
            <Button
              type="button"
              variant="outline"
              disabled={disabled}
              onClick={startEdit}
            >
              <Pencil className="h-4 w-4" />
              {t('resumeEdit')}
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              disabled={saving}
              onClick={cancelEdit}
            >
              {t('cancel')}
            </Button>
          )}

          <Button
            type="button"
            variant="destructive"
            disabled={disabled}
            onClick={() => setDeleteDialogOpen(true)}
          >
            {deleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            {t('resumeDelete')}
          </Button>
        </div>
      </div>

      {editing && (
        <div className="mt-4 space-y-3 border-t border-border/40 pt-4">
          <Input
            value={draftLabel}
            onChange={(event) => setDraftLabel(event.target.value)}
            placeholder={t('resumeLabelPlaceholder')}
            aria-label={t('resumeLabel')}
            maxLength={80}
            disabled={saving}
          />
          {draftUrl !== resume.url && (
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-200">
              {t('resumeReplaceWarning')}
            </p>
          )}
          <PdfUpload
            value={draftUrl || undefined}
            fileName={draftFileName || undefined}
            onChange={(url, fileName) => {
              setDraftUrl(url);
              setDraftFileName(fileName);
            }}
            disabled={saving}
            cleanup={cleanup}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="accent"
              disabled={!hasChanges || saving}
              onClick={() => void handleSave()}
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? t('saving') : t('resumeSaveChanges')}
            </Button>
          </div>
        </div>
      )}

      <a
        href={resume.url}
        download={resume.fileName}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-teal-600 hover:underline dark:text-teal-400"
      >
        <FileDown className="h-4 w-4" />
        {t('resumeDownloadCurrent')}
      </a>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={t('resumeDeleteTitle')}
        description={t('resumeDeleteConfirm', { label: resume.label })}
        confirmLabel={t('resumeDelete')}
        cancelLabel={t('cancel')}
        onConfirm={confirmDelete}
        loading={deleting}
      />
    </li>
  );
}

export default function ResumeSettingsSection() {
  const t = useTranslations('Settings');
  const cleanup = useUploadCleanup();

  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [refreshing, setRefreshing] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newFileName, setNewFileName] = useState('');

  const load = useCallback(
    async (options?: { silent?: boolean }) => {
      setRefreshing(true);
      try {
        const res = await fetch('/api/admin/resume');
        if (!res.ok) {
          if (res.status === 403) {
            if (!options?.silent) {
              toast.error(t('resumeForbiddenError'));
            }
            return;
          }
          throw new Error('load failed');
        }

        const json = (await res.json()) as ResumeListResponse;
        setResumes(json.data.resumes);
      } catch {
        if (!options?.silent) {
          toast.error(t('resumeLoadError'));
        }
      } finally {
        setRefreshing(false);
      }
    },
    [t]
  );

  useEffect(() => {
    void load({ silent: true });
  }, [load]);

  const handleCreate = async () => {
    if (!newUrl) {
      toast.error(t('resumeNoFile'));
      return;
    }
    if (!newLabel.trim()) {
      toast.error(t('resumeAddNoLabel'));
      return;
    }

    setCreating(true);
    try {
      const res = await fetch('/api/admin/resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: newLabel.trim(),
          url: newUrl,
          fileName: ensurePdfFileName(newFileName),
        }),
      });

      if (!res.ok) throw new Error('create failed');

      cleanup.commit();
      setNewLabel('');
      setNewUrl('');
      setNewFileName('');
      setShowAddForm(false);
      await load({ silent: true });
      toast.success(t('resumeCreated'));
    } catch {
      toast.error(t('resumeCreateError'));
    } finally {
      setCreating(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch('/api/admin/resume/default', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) throw new Error('set default failed');

      await load({ silent: true });
      toast.success(t('resumeDefaultSaved'));
    } catch {
      toast.error(t('resumeDefaultError'));
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdate = async (
    id: string,
    data: { label?: string; url?: string; fileName?: string }
  ): Promise<boolean> => {
    try {
      const res = await fetch('/api/admin/resume', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...data }),
      });

      if (!res.ok) throw new Error('update failed');

      cleanup.commit();
      await load({ silent: true });
      toast.success(t('resumeUpdated'));
      return true;
    } catch {
      toast.error(t('resumeUpdateError'));
      return false;
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/resume?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('delete failed');

      setResumes((current) => current.filter((resume) => resume.id !== id));
      await load({ silent: true });
      toast.success(t('resumeDeleted'));
    } catch {
      toast.error(t('resumeDeleteError'));
    }
  };

  return (
    <ContentCard>
      <SectionHeader
        title={t('resumeTitle')}
        description={t('resumeDescription')}
      />

      {refreshing && resumes.length === 0 && (
        <p className="-mt-2 mb-4 inline-flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          {t('resumeLoading')}
        </p>
      )}

      {!refreshing && resumes.length === 0 && (
        <p className="-mt-2 mb-4 rounded-lg border border-dashed border-border/70 bg-muted/20 px-4 py-6 text-center text-sm text-muted-foreground">
          {t('resumeEmpty')}
        </p>
      )}

      {resumes.length > 0 && (
        <ul className="-mt-2 mb-2 space-y-3">
          {resumes.map((resume) => (
            <ResumeCard
              key={resume.id}
              resume={resume}
              busy={busyId === resume.id}
              onSetDefault={handleSetDefault}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              cleanup={cleanup}
            />
          ))}
        </ul>
      )}

      {showAddForm ? (
        <div className="mt-4 space-y-3 rounded-xl border border-teal-500/30 bg-teal-500/[0.03] p-4">
          <p className="text-sm font-semibold text-foreground">
            {t('resumeAddTitle')}
          </p>
          <Input
            value={newLabel}
            onChange={(event) => setNewLabel(event.target.value)}
            placeholder={t('resumeLabelPlaceholder')}
            aria-label={t('resumeLabel')}
            maxLength={80}
            disabled={creating}
          />
          <PdfUpload
            value={newUrl || undefined}
            fileName={newFileName || undefined}
            onChange={(url, fileName) => {
              setNewUrl(url);
              setNewFileName(fileName);
            }}
            disabled={creating}
            cleanup={cleanup}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="accent"
              disabled={!newUrl || !newLabel.trim() || creating}
              onClick={() => void handleCreate()}
            >
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              {creating ? t('saving') : t('resumeAdd')}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={creating}
              onClick={() => {
                if (newUrl) cleanup.release(newUrl);
                setNewLabel('');
                setNewUrl('');
                setNewFileName('');
                setShowAddForm(false);
              }}
            >
              {t('cancel')}
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 border-t border-border/40 pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={creating}
            onClick={() => setShowAddForm(true)}
          >
            <Plus className="h-4 w-4" />
            {t('resumeAddTitle')}
          </Button>
        </div>
      )}
    </ContentCard>
  );
}
