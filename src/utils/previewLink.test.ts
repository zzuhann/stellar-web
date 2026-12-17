import { describe, expect, it } from 'vitest';
import type { CoffeeEvent } from '@/types';
import {
  buildPreviewDmUrl,
  buildPreviewPath,
  formatDateWithRelative,
  getImportReviewState,
} from './previewLink';

const ts = (iso: string) => ({ _seconds: Date.parse(iso) / 1000, _nanoseconds: 0 });

describe('buildPreviewPath', () => {
  it('組出前端預覽頁路徑（單數 /event，跟正式活動頁一致）', () => {
    expect(buildPreviewPath('abc123', 'key_-XYZ')).toBe('/event/abc123/preview?k=key_-XYZ');
  });

  it('id 與 key 都會 encode', () => {
    expect(buildPreviewPath('a/b', 'k&x=1')).toBe('/event/a%2Fb/preview?k=k%26x%3D1');
  });
});

describe('buildPreviewDmUrl', () => {
  it.each([
    ['instagram', 'instagram'],
    ['threads', 'threads'],
  ] as const)('%s：帶 utm_source=%s 與 utm_medium=dm', (platform, source) => {
    const url = new URL(
      buildPreviewDmUrl('https://www.stellar-zone.com', 'ev1', 'secret', platform)
    );
    expect(url.origin).toBe('https://www.stellar-zone.com');
    expect(url.pathname).toBe('/event/ev1/preview');
    expect(url.searchParams.get('k')).toBe('secret');
    expect(url.searchParams.get('utm_source')).toBe(source);
    expect(url.searchParams.get('utm_medium')).toBe('dm');
  });

  it('跟著目前網站的 origin（本機測試時是 localhost）', () => {
    expect(buildPreviewDmUrl('http://localhost:3000', 'ev1', 'k', 'threads')).toBe(
      'http://localhost:3000/event/ev1/preview?k=k&utm_source=threads&utm_medium=dm'
    );
  });
});

describe('getImportReviewState', () => {
  const base = { source: 'import', status: 'pending' } as const;

  it('匯入＋待審核＋投稿者是管理員 → 等主辦回覆', () => {
    expect(getImportReviewState({ ...base, createdByRole: 'admin' })).toBe('awaiting_host');
  });

  it('匯入＋待審核＋投稿者是一般使用者 → 主辦已接手', () => {
    expect(getImportReviewState({ ...base, createdByRole: 'user' })).toBe('host_claimed');
  });

  it.each<Partial<CoffeeEvent>>([
    { source: 'submission', status: 'pending', createdByRole: 'admin' },
    { source: undefined, status: 'pending', createdByRole: 'admin' },
    { source: 'import', status: 'approved', createdByRole: 'admin' },
    { source: 'import', status: 'rejected', createdByRole: 'user' },
    { source: 'import', status: 'pending', createdByRole: undefined },
  ])('其他組合沒有標籤：%o', (event) => {
    expect(
      getImportReviewState(event as Pick<CoffeeEvent, 'source' | 'status' | 'createdByRole'>)
    ).toBeNull();
  });
});

describe('formatDateWithRelative', () => {
  // 2026-11-22 12:00 台北
  const now = new Date('2026-11-22T04:00:00.000Z');

  it('過去的日子：「11/20（2 天前）」', () => {
    expect(formatDateWithRelative(ts('2026-11-20T10:00:00+08:00'), now)).toBe('11/20（2 天前）');
  });

  it('未來的日子：「11/28（6 天後）」', () => {
    expect(formatDateWithRelative(ts('2026-11-28T00:00:00+08:00'), now)).toBe('11/28（6 天後）');
  });

  it('同一個台北日曆日：「今天」', () => {
    expect(formatDateWithRelative(ts('2026-11-22T23:59:00+08:00'), now)).toBe('11/22（今天）');
  });

  it('以台北日曆日計算，不是 24 小時：台北凌晨的時間點算隔天', () => {
    // UTC 11/22 16:30 = 台北 11/23 00:30
    expect(formatDateWithRelative('2026-11-22T16:30:00.000Z', now)).toBe('11/23（1 天後）');
  });

  it('接受 ISO 字串；無效日期顯示「—」', () => {
    expect(formatDateWithRelative('2026-11-15T03:00:00.000Z', now)).toBe('11/15（7 天前）');
    expect(formatDateWithRelative('not a date', now)).toBe('—');
  });
});
