import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { decryptBackup, encryptBackup, isEncryptedBackup } from './encryption';

describe('backup encryption', () => {
  beforeEach(() => {
    vi.stubEnv('BACKUP_ENCRYPTION_KEY', 'test-key-one');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('round-trips and hides the content', () => {
    const plain = Buffer.from('{"User":[{"email":"a@example.com"}]}');
    const encrypted = encryptBackup(plain);

    expect(isEncryptedBackup(encrypted)).toBe(true);
    expect(encrypted.includes(Buffer.from('a@example.com'))).toBe(false);
    expect(decryptBackup(encrypted).equals(plain)).toBe(true);
  });

  it('rejects a wrong key', () => {
    const encrypted = encryptBackup(Buffer.from('secret'));
    vi.stubEnv('BACKUP_ENCRYPTION_KEY', 'test-key-two');
    expect(() => decryptBackup(encrypted)).toThrow();
  });

  it('rejects a modified file', () => {
    const encrypted = encryptBackup(Buffer.from('secret'));
    encrypted[encrypted.length - 1] ^= 1;
    expect(() => decryptBackup(encrypted)).toThrow();
  });

  it('refuses to back up without a key', () => {
    vi.stubEnv('BACKUP_ENCRYPTION_KEY', '');
    vi.stubEnv('NEXTAUTH_SECRET', '');
    expect(() => encryptBackup(Buffer.from('secret'))).toThrow(/required/);
  });
});
