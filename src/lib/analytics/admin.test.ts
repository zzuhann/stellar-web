import { sendGAEvent } from '@next/third-parties/google';
import { describe, expect, it, vi } from 'vitest';
import { GA_ADMIN_FLAG_KEY, markAdminTraffic } from './admin';

vi.mock('@next/third-parties/google', () => ({ sendGAEvent: vi.fn() }));

describe('markAdminTraffic', () => {
  it('寫入旗標給下次載入的 ga-guard 讀，並立刻設定 is_admin user property', () => {
    localStorage.removeItem(GA_ADMIN_FLAG_KEY);
    markAdminTraffic();
    expect(localStorage.getItem(GA_ADMIN_FLAG_KEY)).toBe('1');
    expect(sendGAEvent).toHaveBeenCalledWith('set', 'user_properties', { is_admin: 'true' });
  });
});
