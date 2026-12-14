import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StrictMode, createRef, useState } from 'react';
import ArtistSearchModal from './ArtistSearchModal';

const push = vi.fn();
const toggleAuthModal = vi.fn();
let mockPathname = '/';
let mockUser: { uid: string } | null = { uid: 'user-1' };
let mockAuthLoading = false;

const sendGAEvent = vi.fn();
const searchResults: Array<{ id: string; stageName: string }> = [];
let searchLoading = false;
let searchStatus: { isSuccess: boolean; fetchStatus: 'idle' | 'fetching' | 'paused' } = {
  isSuccess: true,
  fetchStatus: 'idle',
};

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  usePathname: () => mockPathname,
}));

vi.mock('@next/third-parties/google', () => ({
  sendGAEvent: (...args: unknown[]) => sendGAEvent(...args),
}));

vi.mock('@/lib/auth-context', () => ({
  useAuth: () => ({ user: mockUser, loading: mockAuthLoading, toggleAuthModal }),
}));

vi.mock('@/hooks/useArtistSearch', () => ({
  useArtistSearch: () => ({ data: searchResults, isLoading: searchLoading, ...searchStatus }),
}));

// Debounce adds real timers noise unrelated to what these tests verify; pass value through.
// Venue results have their own suite (ArtistSearchModal.venues.test.tsx); here the lookup settles with no venues.
vi.mock('@/hooks/useVenueSearch', () => ({
  VENUE_SEARCH_LIMIT: 3,
  useVenueSearch: () => ({
    data: { venues: [], pagination: { page: 1, limit: 3, total: 0, totalPages: 0 } },
    isSuccess: true,
    isError: false,
    fetchStatus: 'idle',
  }),
}));

vi.mock('@/hooks/useDebounce', () => ({
  useDebounce: <T,>(value: T) => value,
}));

vi.mock('@/hooks/useScrollLock', () => ({
  useScrollLock: () => {},
}));

vi.mock('../ArtistCard/ArtistCardLink', () => ({
  default: ({
    artist,
    onBeforeNavigate,
  }: {
    artist: { id: string; stageName: string };
    onBeforeNavigate?: () => void;
  }) => (
    <button type="button" onClick={onBeforeNavigate}>
      {artist.stageName}
    </button>
  ),
}));

describe('ArtistSearchModal', () => {
  beforeEach(() => {
    mockPathname = '/';
    mockUser = { uid: 'user-1' };
    mockAuthLoading = false;
    searchResults.length = 0;
    searchLoading = false;
    searchStatus = { isSuccess: true, fetchStatus: 'idle' };
    push.mockClear();
    toggleAuthModal.mockClear();
    sendGAEvent.mockClear();
  });

  afterEach(cleanup);

  it('focuses the search input when opened (TC-001/002/003/006)', () => {
    render(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />);
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: '搜尋藝人' }));
  });

  it('fires search_artist with entryPoint and the real pathname, not a hardcoded "/" (TC-020/024)', () => {
    mockPathname = '/map/some-artist';
    render(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />);

    expect(sendGAEvent).toHaveBeenCalledWith(
      'event',
      'search_artist',
      expect.objectContaining({ event_page: '/map/some-artist', entry_point: 'header' })
    );
  });

  it('fires search_artist with entryPoint=top_artists when opened from the pill (TC-021)', () => {
    render(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="top_artists" />);
    expect(sendGAEvent).toHaveBeenCalledWith(
      'event',
      'search_artist',
      expect.objectContaining({ entry_point: 'top_artists' })
    );
  });

  it('fires search_artist with entryPoint=search_section when opened from SearchSection (TC-022)', () => {
    render(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="search_section" />);
    expect(sendGAEvent).toHaveBeenCalledWith(
      'event',
      'search_artist',
      expect.objectContaining({ entry_point: 'search_section' })
    );
  });

  it('clicking a result card fires click_artist with matching entryPoint/pathname and closes the modal (TC-004/018/023/024)', async () => {
    mockPathname = '/map/old-artist';
    searchResults.push({ id: 'artist-2', stageName: '新藝人' });
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(<ArtistSearchModal isOpen={true} onClose={onClose} entryPoint="top_artists" />);
    await user.type(screen.getByRole('textbox', { name: '搜尋藝人' }), '新藝人');
    await user.click(screen.getByRole('button', { name: '新藝人' }));

    expect(sendGAEvent).toHaveBeenCalledWith(
      'event',
      'click_artist',
      expect.objectContaining({
        event_page: '/map/old-artist',
        entry_point: 'top_artists',
        content_id: 'artist-2',
      })
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('works normally when opened on a non-home page: search and result click keep the real pathname as event_page (TC-016)', async () => {
    mockPathname = '/map/xxx';
    searchResults.push({ id: 'new-artist', stageName: '新藝人' });
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(<ArtistSearchModal isOpen={true} onClose={onClose} entryPoint="header" />);

    expect(sendGAEvent).toHaveBeenCalledWith(
      'event',
      'search_artist',
      expect.objectContaining({ event_page: '/map/xxx', entry_point: 'header' })
    );

    await user.type(screen.getByRole('textbox', { name: '搜尋藝人' }), '新藝人');
    await user.click(screen.getByRole('button', { name: '新藝人' }));

    expect(sendGAEvent).toHaveBeenCalledWith(
      'event',
      'click_artist',
      expect.objectContaining({
        event_page: '/map/xxx',
        entry_point: 'header',
        content_id: 'new-artist',
      })
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  const searchEvents = () => sendGAEvent.mock.calls.filter((call) => call[1] === 'search');

  it('fires search once per term per session: trailing space and case-only edits do not resend', async () => {
    searchResults.push({ id: 'a1', stageName: 'Winter' });
    render(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />);
    const input = screen.getByRole('textbox', { name: '搜尋藝人' });
    await userEvent.type(input, ' Winter ');
    await userEvent.clear(input);
    await userEvent.type(input, 'WINTER');

    expect(searchEvents().filter((call) => call[2].search_term === 'winter')).toEqual([
      [
        'event',
        'search',
        expect.objectContaining({ search_term: 'winter', result_count: 1, entry_point: 'header' }),
      ],
    ]);
  });

  it('does not fire search until the query settles successfully, then reports the fresh count', () => {
    searchStatus = { isSuccess: false, fetchStatus: 'paused' }; // offline, no cache
    const { rerender } = render(
      <ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />
    );
    fireEvent.change(screen.getByRole('textbox', { name: '搜尋藝人' }), {
      target: { value: 'winter' },
    });
    searchStatus = { isSuccess: true, fetchStatus: 'paused' }; // offline with stale cache
    rerender(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />);
    searchStatus = { isSuccess: true, fetchStatus: 'fetching' }; // stale cache refetching
    rerender(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />);
    expect(searchEvents()).toHaveLength(0);

    searchResults.push({ id: 'a1', stageName: 'Winter' }, { id: 'a2', stageName: 'Winter 2' });
    searchStatus = { isSuccess: true, fetchStatus: 'idle' };
    rerender(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />);
    expect(searchEvents()).toEqual([
      ['event', 'search', expect.objectContaining({ search_term: 'winter', result_count: 2 })],
    ]);
  });

  it('fires search_artist once under StrictMode, and again after a reopen', () => {
    const modal = (isOpen: boolean) => (
      <StrictMode>
        <ArtistSearchModal isOpen={isOpen} onClose={vi.fn()} entryPoint="header" />
      </StrictMode>
    );
    const opens = () => sendGAEvent.mock.calls.filter((call) => call[1] === 'search_artist');
    const { rerender } = render(modal(true));
    expect(opens()).toHaveLength(1);

    rerender(modal(false));
    rerender(modal(true));
    expect(opens()).toHaveLength(2);
  });

  it('waits for auth to resolve, then fires search_artist once with the real uid and keeps focus', () => {
    mockUser = null;
    mockAuthLoading = true;
    const { rerender } = render(
      <ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />
    );
    expect(sendGAEvent).not.toHaveBeenCalled();

    const input = screen.getByRole('textbox', { name: '搜尋藝人' });
    input.blur();
    mockUser = { uid: 'user-1' };
    mockAuthLoading = false;
    rerender(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />);
    mockUser = { uid: 'user-2' };
    rerender(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />);

    expect(sendGAEvent).toHaveBeenCalledExactlyOnceWith(
      'event',
      'search_artist',
      expect.objectContaining({ user_id: 'user-1' })
    );
    expect(document.activeElement).not.toBe(input);
  });

  it('keeps dedupe across uid changes while open, and resets it when the modal reopens', () => {
    const type = (value: string) =>
      fireEvent.change(screen.getByRole('textbox', { name: '搜尋藝人' }), { target: { value } });
    const terms = () => searchEvents().map((call) => call[2].search_term);
    const { rerender } = render(
      <ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />
    );
    type('winter');
    mockUser = { uid: 'user-2' };
    rerender(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />);
    type('aespa');
    type('winter');
    expect(terms()).toEqual(['winter', 'aespa']);

    rerender(<ArtistSearchModal isOpen={false} onClose={vi.fn()} entryPoint="header" />);
    rerender(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />);
    type('winter');
    expect(terms()).toEqual(['winter', 'aespa', 'winter']);
  });

  it('fires search with result_count 0 when the artist is not on the site', () => {
    render(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />);
    fireEvent.change(screen.getByRole('textbox', { name: '搜尋藝人' }), {
      target: { value: '邊佑錫' },
    });
    expect(searchEvents()).toEqual([
      ['event', 'search', expect.objectContaining({ search_term: '邊佑錫', result_count: 0 })],
    ]);
  });

  it('pressing Escape closes the modal regardless of which element has focus (TC-011)', async () => {
    searchResults.push({ id: 'artist-3', stageName: '找得到的藝人' });
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(<ArtistSearchModal isOpen={true} onClose={onClose} entryPoint="header" />);
    await user.type(screen.getByRole('textbox', { name: '搜尋藝人' }), '找得到的藝人');
    // Move focus onto the result card (not the input) before pressing Escape
    screen.getByRole('button', { name: '找得到的藝人' }).focus();
    await user.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('clicking the overlay closes the modal and returns focus to the trigger (TC-012)', async () => {
    const triggerButton = document.createElement('button');
    document.body.appendChild(triggerButton);
    const triggerRef = createRef<HTMLButtonElement>();
    (triggerRef as { current: HTMLButtonElement }).current = triggerButton;

    const onClose = vi.fn();
    const user = userEvent.setup();
    // useFocusTrap only returns focus when isActive flips true->false, so isOpen must be real state here (a static prop would never let that transition happen).
    function Wrapper() {
      const [isOpen, setIsOpen] = useState(true);
      return (
        <ArtistSearchModal
          isOpen={isOpen}
          onClose={() => {
            onClose();
            setIsOpen(false);
          }}
          entryPoint="header"
          triggerRef={triggerRef}
        />
      );
    }
    render(<Wrapper />);

    await user.click(screen.getByRole('dialog'));
    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(document.activeElement).toBe(triggerButton));

    document.body.removeChild(triggerButton);
  });

  it('clicking the close (X) button closes the modal (TC-013)', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<ArtistSearchModal isOpen={true} onClose={onClose} entryPoint="header" />);

    await user.click(screen.getByRole('button', { name: '關閉搜尋' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('clears the input whenever isOpen flips to false, however it closed (route-change close, TC-019)', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />
    );
    await user.type(screen.getByRole('textbox', { name: '搜尋藝人' }), '不會保留');

    rerender(<ArtistSearchModal isOpen={false} onClose={vi.fn()} entryPoint="header" />);
    rerender(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />);

    expect((screen.getByRole('textbox', { name: '搜尋藝人' }) as HTMLInputElement).value).toBe('');
  });

  it('未登入點「新增藝人」CTA：先關閉搜尋 modal 再開啟登入流程，避免被搜尋 modal 蓋住 (TC-015 known bug fix)', async () => {
    mockUser = null;
    searchResults.push({ id: 'artist-4', stageName: '任一藝人' });
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(<ArtistSearchModal isOpen={true} onClose={onClose} entryPoint="header" />);
    await user.type(screen.getByRole('textbox', { name: '搜尋藝人' }), '任一藝人');
    await user.click(screen.getByText(/點擊前往新增/));

    expect(onClose).toHaveBeenCalledTimes(1);
    // AuthModal opens after the search modal's own exit transition, not in the same tick.
    await waitFor(() => expect(toggleAuthModal).toHaveBeenCalledWith('/submit-artist'));
  });

  it('已登入點「新增藝人」CTA：關閉搜尋 modal 並導向 /submit-artist (TC-005/027)', async () => {
    mockUser = { uid: 'user-1' };
    searchResults.push({ id: 'artist-5', stageName: '任一藝人' });
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(<ArtistSearchModal isOpen={true} onClose={onClose} entryPoint="header" />);
    await user.type(screen.getByRole('textbox', { name: '搜尋藝人' }), '任一藝人');
    await user.click(screen.getByText(/點擊前往新增/));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith('/submit-artist');
  });

  it('未登入搜不到結果時點 CTA 一樣先關閉 modal 再開登入流程 (TC-026)', async () => {
    mockUser = null;
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(<ArtistSearchModal isOpen={true} onClose={onClose} entryPoint="header" />);
    await user.type(screen.getByRole('textbox', { name: '搜尋藝人' }), '查無此人');
    await user.click(screen.getByText(/點擊前往新增/));

    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(toggleAuthModal).toHaveBeenCalledWith('/submit-artist'));
  });

  it('登入框的 300ms 延遲在元件卸載後不會觸發 (unmount cancels the pending auth handoff)', () => {
    mockUser = null;
    searchResults.push({ id: 'artist-6', stageName: '任一藝人' });
    const onClose = vi.fn();

    vi.useFakeTimers();
    try {
      const { unmount } = render(
        <ArtistSearchModal isOpen={true} onClose={onClose} entryPoint="header" />
      );
      fireEvent.change(screen.getByRole('textbox', { name: '搜尋藝人' }), {
        target: { value: '任一藝人' },
      });
      fireEvent.click(screen.getByText(/點擊前往新增/));

      unmount();
      vi.advanceTimersByTime(300);

      expect(toggleAuthModal).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it('登入框的 300ms 延遲內若 pathname 改變則不觸發 (route change cancels the pending auth handoff)', () => {
    mockUser = null;
    mockPathname = '/';
    searchResults.push({ id: 'artist-7', stageName: '任一藝人' });
    const onClose = vi.fn();

    vi.useFakeTimers();
    try {
      const { rerender } = render(
        <ArtistSearchModal isOpen={true} onClose={onClose} entryPoint="header" />
      );
      fireEvent.change(screen.getByRole('textbox', { name: '搜尋藝人' }), {
        target: { value: '任一藝人' },
      });
      fireEvent.click(screen.getByText(/點擊前往新增/));

      mockPathname = '/map/other-artist';
      rerender(<ArtistSearchModal isOpen={true} onClose={onClose} entryPoint="header" />);
      vi.advanceTimersByTime(300);

      expect(toggleAuthModal).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it('未登入時連點「新增藝人」CTA 只會呼叫一次 toggleAuthModal (double-click guard, TC-015)', () => {
    mockUser = null;
    searchResults.push({ id: 'artist-8', stageName: '任一藝人' });
    const onClose = vi.fn();

    vi.useFakeTimers();
    try {
      render(<ArtistSearchModal isOpen={true} onClose={onClose} entryPoint="header" />);
      fireEvent.change(screen.getByRole('textbox', { name: '搜尋藝人' }), {
        target: { value: '任一藝人' },
      });
      const cta = screen.getByText(/點擊前往新增/);
      fireEvent.click(cta);
      fireEvent.click(cta);

      vi.advanceTimersByTime(300);

      expect(toggleAuthModal).toHaveBeenCalledTimes(1);
      expect(toggleAuthModal).toHaveBeenCalledWith('/submit-artist');
      expect(onClose).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('已登入時連點「新增藝人」CTA 導向安全，不會重複切換登入框 (router.push is not a toggle, TC-005)', () => {
    mockUser = { uid: 'user-1' };
    searchResults.push({ id: 'artist-9', stageName: '任一藝人' });
    const onClose = vi.fn();

    render(<ArtistSearchModal isOpen={true} onClose={onClose} entryPoint="header" />);
    fireEvent.change(screen.getByRole('textbox', { name: '搜尋藝人' }), {
      target: { value: '任一藝人' },
    });
    const cta = screen.getByText(/點擊前往新增/);
    fireEvent.click(cta);
    fireEvent.click(cta);

    // router.push (unlike toggleAuthModal) isn't a toggle, so repeated calls to the same route are harmless.
    expect(push).toHaveBeenCalledWith('/submit-artist');
    expect(toggleAuthModal).not.toHaveBeenCalled();
  });

  it('顯示既有的空狀態／載入中／結果文案，樣式不變 (TC-025)', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />
    );
    expect(screen.getByText('搜尋藝人、團體或角色')).toBeTruthy();

    await user.type(screen.getByRole('textbox', { name: '搜尋藝人' }), 'abc');

    searchLoading = true;
    rerender(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />);
    expect(screen.getByText('搜尋中...')).toBeTruthy();

    searchLoading = false;
    rerender(<ArtistSearchModal isOpen={true} onClose={vi.fn()} entryPoint="header" />);
    expect(screen.getByText('找不到符合的結果')).toBeTruthy();
  });
});
