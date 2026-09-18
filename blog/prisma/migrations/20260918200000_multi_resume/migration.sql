-- SiteResume tablosu çoklu CV desteğine geçiriliyor: her satır bir CV,
-- "isDefault" işaretli olanı public sitede yayınlanır.

-- AlterTable
ALTER TABLE "SiteResume" ADD COLUMN     "label" TEXT NOT NULL DEFAULT 'CV',
ADD COLUMN     "isDefault" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Backfill: mevcut tek CV satırı varsayılan olarak işaretlenir.
UPDATE "SiteResume" SET "label" = "fileName", "isDefault" = true;

-- CreateIndex
CREATE INDEX "SiteResume_isDefault_idx" ON "SiteResume"("isDefault");
