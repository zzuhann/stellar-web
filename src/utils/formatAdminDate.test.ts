import { describe, expect, it } from 'vitest';
import { formatAdminDate } from './formatAdminDate';

const local = new Date(2026, 0, 5, 9, 7);

describe('formatAdminDate', () => {
  it('formats a Firestore timestamp with local date and time', () => {
    expect(formatAdminDate({ _seconds: Math.floor(local.getTime() / 1000) })).toBe(
      '2026-01-05 09:07'
    );
  });

  it('formats an ISO string', () => {
    expect(formatAdminDate(local.toISOString())).toBe('2026-01-05 09:07');
  });

  it('returns a dash for a missing value', () => {
    expect(formatAdminDate(undefined)).toBe('—');
  });

  it('drops the time with withTime: false', () => {
    expect(formatAdminDate(local.toISOString(), { withTime: false })).toBe('2026-01-05');
  });
});
