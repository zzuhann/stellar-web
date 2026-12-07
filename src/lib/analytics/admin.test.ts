import { sendGAEvent } from '@next/third-parties/google';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GA_ADMIN_FLAG_KEY, markAdminTraffic, unmarkAdminTraffic } from './admin';

vi.mock('@next/third-parties/google', () => ({ sendGAEvent: vi.fn() }));

describe('admin GA tagging', () => {
  afterEach(() => {
    localStorage.removeItem(GA_ADMIN_FLAG_KEY);
    vi.clearAllMocks();
  });

  it('markAdminTraffic 寫入旗標給下次載入的 ga-guard 讀，並立刻設定 is_admin user property', () => {
    markAdminTraffic();
    expect(localStorage.getItem(GA_ADMIN_FLAG_KEY)).toBe('1');
    expect(sendGAEvent).toHaveBeenCalledWith('set', 'user_properties', { is_admin: 'true' });
  });

  it('一般使用者在有旗標的瀏覽器登入：清掉旗標並把 is_admin 設回 false', () => {
    localStorage.setItem(GA_ADMIN_FLAG_KEY, '1');
    unmarkAdminTraffic();
    expect(localStorage.getItem(GA_ADMIN_FLAG_KEY)).toBeNull();
    expect(sendGAEvent).toHaveBeenCalledWith('set', 'user_properties', { is_admin: 'false' });
  });

  it('一般使用者、瀏覽器沒有旗標：不送任何 GA 設定', () => {
    unmarkAdminTraffic();
    expect(sendGAEvent).not.toHaveBeenCalled();
  });
});
