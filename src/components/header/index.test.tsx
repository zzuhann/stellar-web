import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Header from './index';
import { useHeaderTitleStore } from '@/store/useHeaderTitleStore';
import { useSiteChromeStore } from '@/store/useSiteChromeStore';

const back = vi.fn();
const push = vi.fn();
let mockPathname = '/';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ back, push }),
  usePathname: () => mockPathname,
}));

vi.mock('@/lib/auth-context', () => ({
  useAuth: () => ({
    authModalOpen: false,
    toggleAuthModal: vi.fn(),
  }),
}));

// Stub out heavy child deps unrelated to the behavior under test (Header not unmounting across routes).
vi.mock('./DesktopNav', () => ({
  default: () => <nav aria-label="stub-desktop-nav" />,
}));

vi.mock('./MobileMenu', () => ({
  default: () => null,
}));

vi.mock('../auth/AuthModal', () => ({
  default: () => null,
}));

describe('Header', () => {
  beforeEach(() => {
    back.mockClear();
    push.mockClear();
    mockPathname = '/';
  });

  afterEach(cleanup);

  it('全螢幕流程（店家投稿步驟）隱藏 header，但不卸載', () => {
    useSiteChromeStore.setState({ hidden: true });
    try {
      render(<Header />);
      const header = document.querySelector('header');
      expect(header).not.toBeNull();
      expect(header?.hidden).toBe(true);
    } finally {
      useSiteChromeStore.setState({ hidden: false });
    }
  });

  it('地圖頁不再回傳 null,仍會渲染 header', () => {
    mockPathname = '/map/wonwoo';
    render(<Header />);
    expect(document.querySelector('header')).not.toBeNull();
  });

  it('重現回報的完整導覽路徑:首頁 → 活動頁 → 地圖頁 → 另一活動頁,返回鍵應呼叫 back() 而非 fallback 到 push', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Header />);

    mockPathname = '/event/wonwoo-2026-07-BWwLJk';
    rerender(<Header />);

    // 修正前:pathname 進入 /map/* 時 Header 直接 return null 整個 unmount,
    // MobileBackButton 用 useRef 記錄的 inSiteDepth 因此被銷毀歸零。
    mockPathname = '/map/wonwoo';
    rerender(<Header />);

    mockPathname = '/event/wonwoo-2026-07-L17Kz6';
    rerender(<Header />);

    await user.click(screen.getByRole('button', { name: '返回上一頁' }));

    // 修正後:Header 在地圖頁仍保持掛載,inSiteDepth 沒有被清空,
    // 應該呼叫 back() 回到 /map/wonwoo,而不是 fallback push('/')
    expect(back).toHaveBeenCalledTimes(1);
    expect(push).not.toHaveBeenCalled();
  });

  it('地圖頁時返回鍵仍會渲染(手機寬度下)', () => {
    mockPathname = '/map/wonwoo';
    render(<Header />);
    expect(screen.getByRole('button', { name: '返回上一頁' })).not.toBeNull();
  });

  it('手機版 header 在 map 頁只有返回／搜尋／選單三顆按鈕（不含分享，已移到 map bottom sheet）', () => {
    mockPathname = '/map/wonwoo';
    render(<Header />);
    const buttonNames = screen.getAllByRole('button').map((btn) => btn.getAttribute('aria-label'));
    expect(buttonNames.sort()).toEqual(['搜尋藝人', '開啟選單', '返回上一頁'].sort());
  });

  it('手機版 header 在 event 頁只有返回／搜尋／選單三顆按鈕（不含分享，已移到 event bottom bar）', () => {
    mockPathname = '/event/wonwoo-2026-07-BWwLJk';
    render(<Header />);
    const buttonNames = screen.getAllByRole('button').map((btn) => btn.getAttribute('aria-label'));
    expect(buttonNames.sort()).toEqual(['搜尋藝人', '開啟選單', '返回上一頁'].sort());
  });

  describe('title 顯示（useHeaderTitleStore）', () => {
    afterEach(() => {
      useHeaderTitleStore.getState().setTitle(null);
    });

    it('title 為 null（非 map 頁）→ 不渲染 title 容器', () => {
      render(<Header />);
      // Exclude the sr-only <h1> so this only matches the title block's <span>
      expect(screen.queryByText(/生日應援地圖/, { selector: 'span' })).toBeNull();
    });

    it('title 有值、無 eyebrow（非地圖頁用法）→ 顯示完整文字，不截斷 DOM 內容', () => {
      useHeaderTitleStore.getState().setTitle('Freen Sarocha Chankimha 的生日應援地圖');
      render(<Header />);
      expect(screen.getByText('Freen Sarocha Chankimha 的生日應援地圖')).not.toBeNull();
    });

    it('title 與 eyebrow 皆有值（地圖頁用法）→ 兩行都渲染，且 DOM 順序為「名字」在前、「生日應援地圖」在後（螢幕閱讀器唸法自然）', () => {
      useHeaderTitleStore.getState().setTitle('生日應援地圖', 'Jeonghan 尹淨漢');
      render(<Header />);

      const titleContainer = screen.getByText('生日應援地圖').closest('h1');
      expect(titleContainer?.textContent).toBe('Jeonghan 尹淨漢生日應援地圖');
    });
  });

  describe('h1', () => {
    afterEach(() => {
      useHeaderTitleStore.getState().setTitle(null);
    });

    it('首頁渲染站名 h1', () => {
      render(<Header />);
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
        'STELLAR | 台灣生日應援地圖平台'
      );
    });

    it('非首頁不渲染站名 h1（頁面自己有 h1，避免重複）', () => {
      mockPathname = '/about';
      render(<Header />);
      expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
    });

    it('地圖頁的 header title 是唯一的 h1', () => {
      mockPathname = '/map/jeonghan';
      useHeaderTitleStore.getState().setTitle('生日應援地圖', 'Jeonghan 尹淨漢');
      render(<Header />);
      const headings = screen.getAllByRole('heading', { level: 1 });
      expect(headings).toHaveLength(1);
      expect(headings[0].textContent).toBe('Jeonghan 尹淨漢生日應援地圖');
    });

    it('ISR 重產首頁時 pathname 為 /index：視同首頁，有站名 h1、沒有返回鍵（避免 hydration mismatch）', () => {
      mockPathname = '/index';
      render(<Header />);
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
        'STELLAR | 台灣生日應援地圖平台'
      );
      expect(screen.queryByRole('button', { name: '返回上一頁' })).toBeNull();
    });
  });
});
