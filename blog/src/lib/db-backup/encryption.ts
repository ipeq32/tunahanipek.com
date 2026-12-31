import {
  createCipheriv,
  createDecipheriv,
  hkdfSync,
  randomBytes,
} from 'node:crypto';

/** Dosya düzeni: MAGIC (4) + tuz (16) + IV (12) + etiket (16) + şifreli veri. */
const MAGIC = Buffer.from('TIB1');
const SALT_LENGTH = 16;
const IV_LENGTH = 12;
const TAG_LENGTH = 16;
const HEADER_LENGTH = MAGIC.length + SALT_LENGTH + IV_LENGTH + TAG_LENGTH;

/**
 * `BACKUP_ENCRYPTION_KEY` ayrı tutulursa oturum anahtarı yenilense de eski
 * yedekler açılabilir. Yoksa `NEXTAUTH_SECRET` kullanılır.
 */
function getBackupSecret(): string {
  const secret =
    process.env.BACKUP_ENCRYPTION_KEY?.trim() || process.env.NEXTAUTH_SECRET;
  if (!secret) {
    throw new Error(
      'BACKUP_ENCRYPTION_KEY or NEXTAUTH_SECRET is required for database backups'
    );
  }
  return secret;
}

function deriveKey(secret: string, salt: Buffer): Buffer {
  return Buffer.from(hkdfSync('sha256', secret, salt, 'db-backup', 32));
}

export function encryptBackup(plain: Buffer): Buffer {
  const salt = randomBytes(SALT_LENGTH);
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(
    'aes-256-gcm',
    deriveKey(getBackupSecret(), salt),
    iv
  );
  const encrypted = Buffer.concat([cipher.update(plain), cipher.final()]);

  return Buffer.concat([MAGIC, salt, iv, cipher.getAuthTag(), encrypted]);
}

export function isEncryptedBackup(data: Buffer): boolean {
  return (
    data.length > HEADER_LENGTH && data.subarray(0, MAGIC.length).equals(MAGIC)
  );
}

export function decryptBackup(data: Buffer): Buffer {
  if (!isEncryptedBackup(data)) {
    throw new Error('Not an encrypted database backup');
  }

  let offset = MAGIC.length;
  const take = (length: number) => data.subarray(offset, (offset += length));
  const salt = take(SALT_LENGTH);
  const iv = take(IV_LENGTH);
  const tag = take(TAG_LENGTH);

  const decipher = createDecipheriv(
    'aes-256-gcm',
    deriveKey(getBackupSecret(), salt),
    iv
  );
  decipher.setAuthTag(tag);
  return Buffer.concat([
    decipher.update(data.subarray(offset)),
    decipher.final(),
  ]);
}
