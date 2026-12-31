import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  isPrimarySuperAdmin,
  isPrimarySuperAdminUser,
  PRIMARY_SUPER_ADMIN_EMAIL,
} from './primary-super-admin';

describe('primary super admin', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('matches only the exact stored address', () => {
    expect(isPrimarySuperAdmin(PRIMARY_SUPER_ADMIN_EMAIL)).toBe(true);
    expect(isPrimarySuperAdmin(PRIMARY_SUPER_ADMIN_EMAIL.toUpperCase())).toBe(
      false
    );
    expect(isPrimarySuperAdmin(` ${PRIMARY_SUPER_ADMIN_EMAIL}`)).toBe(false);
    expect(isPrimarySuperAdmin('')).toBe(false);
    expect(isPrimarySuperAdmin(null)).toBe(false);
  });

  it('also requires the user id when it is configured', () => {
    const owner = { id: 'owner-id', email: PRIMARY_SUPER_ADMIN_EMAIL };
    expect(isPrimarySuperAdminUser(owner)).toBe(true);

    vi.stubEnv('PRIMARY_SUPER_ADMIN_ID', 'owner-id');
    expect(isPrimarySuperAdminUser(owner)).toBe(true);
    expect(isPrimarySuperAdminUser({ ...owner, id: 'other-id' })).toBe(false);
  });
});
