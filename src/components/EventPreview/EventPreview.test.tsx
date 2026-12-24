import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CoffeeEvent } from '@/types';
import { eventsApi } from '@/lib/api';
import showToast from '@/lib/toast';
import EventPreviewClient, { claimedEditPath, publishedEventPath } from './index';

const replaceMock = vi.fn();
const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: replaceMock, push: pushMock }),
}));

const authState = vi.hoisted(() => ({
  user: null as { uid: string; email: string; isAnonymous: boolean } | null,
  userData: null as { role: 'admin' | 'user' } | null,
  loading: false,
}));
vi.mock('@/lib/auth-context', () => ({ useAuth: () => authState }));
vi.mock('@/lib/firebase', () => ({ auth: { currentUser: null } }));
vi.mock('@/hooks/useIsInAppBrowser', () => ({
  useIsInAppBrowser: () => ({ isInAppBrowser: false, loading: false }),
}));

const apiError = (status: number, code?: string) =>
  Object.assign(new Error(`HTTP ${status}`), { response: { status, data: { code } } });

vi.mock('@/lib/api', async () => {
  const errorCodes =
    await vi.importActual<typeof import('@/lib/api/errorCodes')>('@/lib/api/errorCodes');
  return {
    eventsApi: { getPreview: vi.fn(), publishPreview: vi.fn(), claimPreview: vi.fn() },
    handleApiError: vi.fn((_e: unknown, fallback: string) => fallback),
    getApiErrorCode: errorCodes.getApiErrorCode,
    getApiErrorStatus: errorCodes.getApiErrorStatus,
  };
});

vi.mock('@/lib/revalidate', () => ({ revalidatePublicPagesAndWait: vi.fn(async () => {}) }));
vi.mock('@/lib/toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

const track = vi.hoisted(() => ({
  trackPreviewView: vi.fn(),
  trackClaimStart: vi.fn(),
  trackClaimComplete: vi.fn(),
  trackPreviewPublishStart: vi.fn(),
  trackPreviewPublishCancel: vi.fn(),
  trackPreviewPublish: vi.fn(),
}));
vi.mock('@/lib/analytics/preview', () => track);

// 正式活動頁元件很重（swiper、地圖連結…），這裡只驗證預覽頁把說明條和底部按鈕塞進去
vi.mock('@/components/EventDetail', () => ({
  default: ({
    event,
    preview,
  }: {
    event: CoffeeEvent;
    preview: { top: React.ReactNode; bottomBar: React.ReactNode };
  }) => (
    <div>
      {preview.top}
      <h1>{event.title}</h1>
      {preview.bottomBar}
    </div>
  ),
}));
vi.mock('@/components/auth/GoogleLoginButton', () => ({
  default: ({ onSuccess }: { onSuccess: () => void }) => (
    <button type="button" onClick={onSuccess}>
      使用 Google 登入
    </button>
  ),
}));

const event = {
  id: 'ev1',
  slug: 'my-event',
  title: '測試活動',
  artists: [],
  description: '',
  location: { name: '某咖啡廳', address: '台北', coordinates: { lat: 0, lng: 0 } },
  datetime: {
    start: { _seconds: 1784160000, _nanoseconds: 0 },
    end: { _seconds: 1784246400, _nanoseconds: 0 },
  },
  socialMedia: {},
  status: 'pending',
  createdBy: 'admin-uid',
  createdAt: { _seconds: 0, _nanoseconds: 0 },
  updatedAt: { _seconds: 0, _nanoseconds: 0 },
} as CoffeeEvent;

const getPreview = vi.mocked(eventsApi.getPreview);
const publishPreview = vi.mocked(eventsApi.publishPreview);
const claimPreview = vi.mocked(eventsApi.claimPreview);

function renderPreview(previewKey = 'key1') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <EventPreviewClient eventId="ev1" previewKey={previewKey} />
    </QueryClientProvider>
  );
}

beforeEach(() => {
  authState.user = null;
  authState.userData = null;
  authState.loading = false;
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('網址組法', () => {
  it('上架後導到正式頁：有 slug 用 slug，沒有用 id', () => {
    expect(publishedEventPath('ev1', 'my-event')).toBe('/event/my-event');
    expect(publishedEventPath('ev1', null)).toBe('/event/ev1');
  });

  it('認領後導到編輯頁，並帶 claimed=1 顯示說明條', () => {
    expect(claimedEditPath('ev1')).toBe('/submit-event?edit=ev1&claimed=1');
  });
});

describe('EventPreviewClient 連結狀態', () => {
  it('網址沒有 k：直接顯示連結已失效，不打 API', async () => {
    renderPreview('');
    expect(await screen.findByRole('heading', { name: '這個連結已失效' })).toBeTruthy();
    expect(getPreview).not.toHaveBeenCalled();
    expect(track.trackPreviewView).toHaveBeenCalledWith(false, 'ev1', 'invalid');
  });

  it('invalid：顯示連結已失效頁', async () => {
    getPreview.mockResolvedValue({ state: 'invalid' });
    renderPreview();
    expect(await screen.findByRole('heading', { name: '這個連結已失效' })).toBeTruthy();
    expect(screen.queryByText(/活動可能已經上架/)).toBeNull();
    expect(screen.queryByRole('link', { name: '回到首頁' })).toBeNull();
    expect(screen.getByRole('link', { name: '有疑問？聯絡我們' }).getAttribute('href')).toBe(
      '/contact'
    );
  });

  it('published：導到正式活動頁', async () => {
    getPreview.mockResolvedValue({ state: 'published', id: 'ev1', slug: 'my-event' });
    renderPreview();
    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith('/event/my-event'));
    expect(track.trackPreviewView).toHaveBeenCalledWith(false, 'ev1', 'published');
  });

  it('valid：顯示說明條、活動內容和兩個按鈕；送 preview_view', async () => {
    getPreview.mockResolvedValue({ state: 'valid', event });
    renderPreview();
    expect(await screen.findByText('測試活動')).toBeTruthy();
    expect(
      screen.getByText('可以刊登就按下方「直接上架」；想要未來可以自己更新就按「我要自己編輯」。')
    ).toBeTruthy();
    expect(screen.getByText('資料未齊？')).toBeTruthy();
    expect(screen.getByRole('button', { name: '我要自己編輯' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '直接上架' })).toBeTruthy();
    expect(track.trackPreviewView).toHaveBeenCalledWith(false, 'ev1', 'valid');
  });

  it('登入中的管理員：GA 以 isAdmin=true 呼叫（由 analytics 擋掉不送）', async () => {
    authState.userData = { role: 'admin' };
    getPreview.mockResolvedValue({ state: 'valid', event });
    renderPreview();
    await screen.findByText('測試活動');
    expect(track.trackPreviewView).toHaveBeenCalledWith(true, 'ev1', 'valid');
  });
});

describe('EventPreviewClient 直接上架', () => {
  it('按「直接上架」直接進倒數畫面（沒有確認彈窗）；「等一下」回預覽頁、不上架', async () => {
    const user = userEvent.setup();
    getPreview.mockResolvedValue({ state: 'valid', event });
    renderPreview();
    await user.click(await screen.findByRole('button', { name: '直接上架' }));

    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).getByText('即將上架')).toBeTruthy();
    expect(within(dialog).getByRole('timer')).toBeTruthy();
    expect(within(dialog).getByText('「測試活動」倒數結束後就會公開。')).toBeTruthy();
    // The preview stays underneath
    expect(screen.getAllByText('測試活動').length).toBeGreaterThan(0);
    expect(track.trackPreviewPublishStart).toHaveBeenCalledWith(false, 'ev1');

    await user.click(screen.getByRole('button', { name: '等一下' }));
    expect(screen.getByRole('button', { name: '直接上架' })).toBeTruthy();
    expect(publishPreview).not.toHaveBeenCalled();
    expect(track.trackPreviewPublishCancel).toHaveBeenCalledWith(false, 'ev1', expect.any(Number));
  });

  it('倒數彈窗按 Esc 等同「等一下」：關閉、不上架、送 cancel', async () => {
    const user = userEvent.setup();
    getPreview.mockResolvedValue({ state: 'valid', event });
    renderPreview();
    await user.click(await screen.findByRole('button', { name: '直接上架' }));
    expect(screen.getByRole('alertdialog')).toBeTruthy();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(publishPreview).not.toHaveBeenCalled();
    expect(track.trackPreviewPublishCancel).toHaveBeenCalledTimes(1);
  });

  it('上架中：兩個按鈕停用，Esc 關不掉彈窗', async () => {
    const user = userEvent.setup();
    getPreview.mockResolvedValue({ state: 'valid', event });
    publishPreview.mockReturnValue(new Promise(() => {}));
    renderPreview();
    await user.click(await screen.findByRole('button', { name: '直接上架' }));
    await user.click(screen.getByRole('button', { name: '立即上架' }));

    const dialog = screen.getByRole('alertdialog');
    expect(await within(dialog).findByText('上架中…')).toBeTruthy();
    expect(within(dialog).getByRole('button', { name: '等一下' })).toHaveProperty('disabled', true);
    expect(within(dialog).getByRole('button', { name: '立即上架' })).toHaveProperty(
      'disabled',
      true
    );

    await user.keyboard('{Escape}');
    expect(screen.getByRole('alertdialog')).toBeTruthy();
    expect(track.trackPreviewPublishCancel).not.toHaveBeenCalled();
  });

  it('「立即上架」：呼叫 publish，成功後導到正式活動頁', async () => {
    const user = userEvent.setup();
    getPreview.mockResolvedValue({ state: 'valid', event });
    publishPreview.mockResolvedValue({ state: 'published', id: 'ev1', slug: 'my-event' });
    renderPreview();
    await user.click(await screen.findByRole('button', { name: '直接上架' }));
    await user.click(screen.getByRole('button', { name: '立即上架' }));

    expect(publishPreview).toHaveBeenCalledWith('ev1', 'key1');
    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith('/event/my-event'));
    expect(track.trackPreviewPublish).toHaveBeenCalledWith(false, 'ev1', 'skip');
  });

  it('publish 回 409：重新確認連結，確實失效才顯示連結已失效', async () => {
    const user = userEvent.setup();
    getPreview
      .mockResolvedValueOnce({ state: 'valid', event })
      .mockResolvedValue({ state: 'invalid' });
    publishPreview.mockRejectedValue(apiError(409, 'PREVIEW_LINK_INVALID'));
    renderPreview();
    await user.click(await screen.findByRole('button', { name: '直接上架' }));
    await user.click(screen.getByRole('button', { name: '立即上架' }));
    expect(await screen.findByRole('heading', { name: '這個連結已失效' })).toBeTruthy();
    expect(getPreview).toHaveBeenCalledTimes(2);
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it('publish 回 409 但其實已經上架（例如另一個分頁先按了）：導到正式活動頁', async () => {
    const user = userEvent.setup();
    getPreview
      .mockResolvedValueOnce({ state: 'valid', event })
      .mockResolvedValue({ state: 'published', id: 'ev1', slug: 'my-event' });
    publishPreview.mockRejectedValue(apiError(409, 'PREVIEW_LINK_INVALID'));
    renderPreview();
    await user.click(await screen.findByRole('button', { name: '直接上架' }));
    await user.click(screen.getByRole('button', { name: '立即上架' }));
    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith('/event/my-event'));
    expect(screen.queryByRole('heading', { name: '這個連結已失效' })).toBeNull();
  });
});

describe('EventPreviewClient 409 後重新確認連結仍有效', () => {
  it('提示操作沒有完成，回到預覽頁，不導頁', async () => {
    const user = userEvent.setup();
    getPreview.mockResolvedValue({ state: 'valid', event });
    publishPreview.mockRejectedValue(apiError(409, 'PREVIEW_LINK_INVALID'));
    renderPreview();
    await user.click(await screen.findByRole('button', { name: '直接上架' }));
    await user.click(screen.getByRole('button', { name: '立即上架' }));

    await waitFor(() =>
      expect(showToast.error).toHaveBeenCalledWith('操作沒有完成，請重新整理頁面後再試')
    );
    expect(await screen.findByRole('button', { name: '直接上架' })).toBeTruthy();
    expect(replaceMock).not.toHaveBeenCalled();
  });
});

describe('EventPreviewClient 重新確認失敗與登入狀態未定', () => {
  it('409 後重抓也失敗：只顯示載入失敗畫面，不跳「操作沒有完成」', async () => {
    const user = userEvent.setup();
    getPreview
      .mockResolvedValueOnce({ state: 'valid', event })
      .mockRejectedValue(apiError(429, 'RATE_LIMITED')); // 429 skips the query's own retries
    publishPreview.mockRejectedValue(apiError(409, 'PREVIEW_LINK_INVALID'));
    renderPreview();
    await user.click(await screen.findByRole('button', { name: '直接上架' }));
    await user.click(screen.getByRole('button', { name: '立即上架' }));

    expect(await screen.findByRole('button', { name: '重試' })).toBeTruthy();
    expect(showToast.error).not.toHaveBeenCalledWith('操作沒有完成，請重新整理頁面後再試');
  });

  it('登入狀態還沒確定：先顯示載入中，不出現上架／認領按鈕', async () => {
    authState.loading = true;
    getPreview.mockResolvedValue({ state: 'valid', event });
    renderPreview();
    await waitFor(() => expect(getPreview).toHaveBeenCalled());
    // Let the query resolve, so the buttons would be on screen if auth weren't gating them
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.getByLabelText('載入中')).toBeTruthy();
    expect(screen.queryByRole('button', { name: '我要自己編輯' })).toBeNull();
    expect(screen.queryByRole('button', { name: '直接上架' })).toBeNull();
  });
});

describe('EventPreviewClient 認領', () => {
  it('沒登入：先開 Google 登入（沒有訪客登入），登入後到確認畫面，確認後導到編輯頁', async () => {
    const user = userEvent.setup();
    getPreview.mockResolvedValue({ state: 'valid', event });
    claimPreview.mockResolvedValue({ state: 'claimed', id: 'ev1', slug: 'my-event' });
    renderPreview();
    await user.click(await screen.findByRole('button', { name: '我要自己編輯' }));

    expect(track.trackClaimStart).toHaveBeenCalledWith(false, 'ev1');
    expect(screen.getByText('登入以認領這個活動')).toBeTruthy();
    expect(screen.queryByText(/訪客登入$/)).toBeNull();
    expect(screen.queryByText('認領活動需要 Google 帳號')).toBeNull();
    expect(screen.getByRole('link', { name: '服務條款' }).getAttribute('href')).toBe('/terms');
    expect(screen.getByRole('link', { name: '隱私權政策' }).getAttribute('target')).toBe('_blank');

    authState.user = { uid: 'host', email: 'host@example.com', isAnonymous: false };
    await user.click(screen.getByRole('button', { name: '使用 Google 登入' }));
    expect(await screen.findByText('確認認領「測試活動」？')).toBeTruthy();
    expect(screen.queryByRole('textbox')).toBeNull(); // 沒有備註欄
    expect(
      screen.getByText('活動送出投稿後，會由管理員審核，通過後若修改活動將直接生效')
    ).toBeTruthy();
    expect(screen.queryByText('Stellar 管理員會收到認領通知')).toBeNull();

    await user.click(screen.getByRole('button', { name: '確認認領' }));
    expect(claimPreview).toHaveBeenCalledWith('ev1', 'key1');
    await waitFor(() => expect(pushMock).toHaveBeenCalledWith('/submit-event?edit=ev1&claimed=1'));
    expect(track.trackClaimComplete).toHaveBeenCalledWith(false, 'ev1');
  });

  it('已用 Google 登入：直接到確認畫面', async () => {
    const user = userEvent.setup();
    authState.user = { uid: 'host', email: 'host@example.com', isAnonymous: false };
    getPreview.mockResolvedValue({ state: 'valid', event });
    renderPreview();
    await user.click(await screen.findByRole('button', { name: '我要自己編輯' }));
    expect(screen.getByText('確認認領「測試活動」？')).toBeTruthy();
    expect(screen.getByText('host@example.com')).toBeTruthy();
  });

  it('管理員：按「我要自己編輯」直接提示不能認領，不開登入或確認畫面、不打 API', async () => {
    const user = userEvent.setup();
    authState.user = { uid: 'admin', email: 'admin@example.com', isAnonymous: false };
    authState.userData = { role: 'admin' };
    getPreview.mockResolvedValue({ state: 'valid', event });
    renderPreview();
    await user.click(await screen.findByRole('button', { name: '我要自己編輯' }));

    expect(showToast.error).toHaveBeenCalledWith('管理員帳號不能認領活動，請用主辦的 Google 帳號');
    expect(screen.queryByText('確認認領「測試活動」？')).toBeNull();
    expect(screen.queryByText('登入以認領這個活動')).toBeNull();
    expect(claimPreview).not.toHaveBeenCalled();
    expect(track.trackClaimStart).not.toHaveBeenCalled();
  });

  it('訪客帳號：要求改用 Google 登入', async () => {
    const user = userEvent.setup();
    authState.user = { uid: 'anon', email: '', isAnonymous: true };
    getPreview.mockResolvedValue({ state: 'valid', event });
    renderPreview();
    await user.click(await screen.findByRole('button', { name: '我要自己編輯' }));
    expect(screen.getByText('登入以認領這個活動')).toBeTruthy();
  });

  it('claim 回 403 PREVIEW_CLAIM_GOOGLE_REQUIRED：回到登入畫面顯示提示，連結仍有效', async () => {
    const user = userEvent.setup();
    authState.user = { uid: 'host', email: 'host@example.com', isAnonymous: false };
    getPreview.mockResolvedValue({ state: 'valid', event });
    claimPreview.mockRejectedValue(apiError(403, 'PREVIEW_CLAIM_GOOGLE_REQUIRED'));
    renderPreview();
    await user.click(await screen.findByRole('button', { name: '我要自己編輯' }));
    await user.click(screen.getByRole('button', { name: '確認認領' }));
    expect(await screen.findByRole('alert')).toHaveProperty(
      'textContent',
      '認領活動需要 Google 帳號，請登入 Google。'
    );
    expect(screen.queryByRole('heading', { name: '這個連結已失效' })).toBeNull();
  });

  it('claim 回 409：重新確認連結後顯示連結已失效', async () => {
    const user = userEvent.setup();
    authState.user = { uid: 'host', email: 'host@example.com', isAnonymous: false };
    getPreview
      .mockResolvedValueOnce({ state: 'valid', event })
      .mockResolvedValue({ state: 'invalid' });
    claimPreview.mockRejectedValue(apiError(409, 'PREVIEW_LINK_INVALID'));
    renderPreview();
    await user.click(await screen.findByRole('button', { name: '我要自己編輯' }));
    await user.click(screen.getByRole('button', { name: '確認認領' }));
    expect(await screen.findByRole('heading', { name: '這個連結已失效' })).toBeTruthy();
    expect(pushMock).not.toHaveBeenCalled();
  });
});
