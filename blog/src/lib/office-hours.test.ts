import { describe, expect, it } from 'vitest';

import { isOfficeOpen } from './office-hours';

const at = (value: string) => isOfficeOpen(new Date(`${value}+03:00`));

describe('isOfficeOpen', () => {
  it('is open on weekdays between 08:00 and 16:00 Istanbul time', () => {
    expect(at('2026-12-30T08:00:00')).toBe(true);
    expect(at('2026-12-30T15:59:00')).toBe(true);
  });

  it('is closed outside working hours', () => {
    expect(at('2026-12-30T07:59:00')).toBe(false);
    expect(at('2026-12-30T16:00:00')).toBe(false);
    expect(at('2026-12-30T00:30:00')).toBe(false);
  });

  it('is closed at the weekend', () => {
    expect(at('2027-01-02T10:00:00')).toBe(false);
    expect(at('2027-01-03T10:00:00')).toBe(false);
  });
});
