import { describe, expect, it } from 'vitest';
import { buildReportHref, reportPrefill } from './reportLink';

describe('reportLink', () => {
  it('round-trips an event path through the contact URL', () => {
    const href = buildReportHref('/event/生咖-123');
    const report = new URL(href, 'https://x.test').searchParams.get('report');
    expect(reportPrefill(report)).toBe(
      '回報資訊錯誤：https://www.stellar-zone.com/event/生咖-123\n哪裡有誤：'
    );
  });

  it('accepts venue paths', () => {
    expect(reportPrefill('/venues/abc')).toContain('/venues/abc');
  });

  it('accepts a 200-char segment so the prefill stays under the message limit', () => {
    expect(reportPrefill(`/event/${'a'.repeat(200)}`)).not.toBe('');
  });

  it.each([
    null,
    '',
    '/admin',
    'https://evil.test/event/x',
    '/event/',
    '/event/a b',
    '/event/a/b',
    '/event/..',
    '/venues/%2e%2e',
    '/event/a\\b',
    '/event/.hidden',
    `/event/${'a'.repeat(201)}`,
    '/event/a\u0000',
    '/event/\u007fa',
  ])('ignores %s', (input) => {
    expect(reportPrefill(input)).toBe('');
  });
});
