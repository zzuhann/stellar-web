import { describe, expect, it } from 'vitest';
import { reportPrefill } from '@/utils/reportLink';
import { validate } from './validateContact';

const base = { name: 'a', email: 'a@b.co' };
const prefill = reportPrefill('/event/x');

describe('validate with a report prefill', () => {
  it('rejects the untouched template', () => {
    expect(validate({ ...base, message: prefill }, prefill).message).toBe('請寫下哪裡有誤');
  });

  it('accepts the template once something is added', () => {
    expect(validate({ ...base, message: `${prefill}時間寫錯` }, prefill).message).toBeUndefined();
  });

  it('keeps the empty-message error without a prefill', () => {
    expect(validate({ ...base, message: ' ' }, '').message).toBe('請輸入內容');
  });
});
