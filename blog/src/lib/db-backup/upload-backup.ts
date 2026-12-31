import 'server-only';

import { gzipSync } from 'node:zlib';

import { UTApi, UTFile } from 'uploadthing/server';

import { encryptBackup } from '@/lib/db-backup/encryption';
import { logger } from '@/lib/logger';
import {
  buildBackupCustomId,
  buildBackupFileName,
} from '@/lib/db-backup/retention';

const utapi = new UTApi();

export type UploadedBackup = {
  customId: string;
  fileName: string;
  key: string;
  url: string | null;
  bytes: number;
};

/**
 * Gzip’li ve şifreli dump’ı UploadThing’e yükler. Dump şifre özetlerini ve OAuth
 * token'larını içerdiği için dosya herkese açık bir adreste dursa da okunamamalıdır.
 * `UPLOADTHING_PRIVATE_FILES=true` ise dosya ayrıca özel erişimle yüklenir
 * (UploadThing panelinde özel dosya izni gerekir).
 * Önce silmez — UploadThing silinen customId’yi hemen yeniden kullanmaya izin vermez;
 * her yükleme unique customId alır.
 */
export async function uploadDatabaseBackup(
  json: string,
  date = new Date(),
): Promise<UploadedBackup> {
  const customId = buildBackupCustomId(date);
  const fileName = buildBackupFileName(customId);
  const encrypted = encryptBackup(gzipSync(Buffer.from(json, 'utf8')));

  const file = new UTFile([new Uint8Array(encrypted)], fileName, {
    customId,
    type: 'application/octet-stream',
  });

  const [result] = await utapi.uploadFiles([file], {
    contentDisposition: 'attachment',
    ...(process.env.UPLOADTHING_PRIVATE_FILES === 'true'
      ? { acl: 'private' as const }
      : {}),
  });

  if (!result || result.error || !result.data) {
    const message = result?.error?.message ?? 'Unknown upload error';
    const code = result?.error?.code;
    logger.error('Database backup upload failed', {
      customId,
      bytes: encrypted.byteLength,
      error: message,
      code,
    });
    throw new Error(
      code
        ? `Database backup upload failed: ${code} — ${message}`
        : `Database backup upload failed: ${message}`,
    );
  }

  return {
    customId,
    fileName,
    key: result.data.key,
    url: result.data.ufsUrl ?? result.data.url ?? null,
    bytes: encrypted.byteLength,
  };
}
