import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HomeHero from './HomeHero';
import TopArtistsSection from './TopArtistsSection';
import { useSearchModalStore } from '@/store/useSearchModalStore';

let mockTopArtistsQuery: { data?: unknown[]; isLoading: boolean; isError?: boolean } = {
  data: [],
  isLoading: true,
};

vi.mock('@/hooks/useHomePage', () => ({
  useTopArtistsQuery: () => mockTopArtistsQuery,
}));

vi.mock('@/lib/auth-context', () => ({
  useAuth: () => ({ user: null }),
}));

// TopArtistCarousel drags in Swiper/next-image; irrelevant to the entry points under test.
vi.mock('./TopArtistCarousel', () => ({
  default: () => null,
}));

const SEARCH_NAME = '搜尋藝人、團體或角色';
// Some cases swap `open` for a spy; restore the real action so later cases see real store state.
const realOpen = useSearchModalStore.getState().open;

describe('HomeHero', () => {
  beforeEach(() => {
    useSearchModalStore.setState({
      isOpen: false,
      entryPoint: null,
      triggerRef: null,
      open: realOpen,
    });
    mockTopArtistsQuery = { data: [], isLoading: true };
  });
  afterEach(cleanup);

  it('renders the headline as the only h1, plus the subtitle', () => {
    render(<HomeHero />);

    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0].textContent).toBe('在這裡，你可以找到在台灣舉辦的生日應援');
    expect(screen.getByText('透過地圖，發現在自己附近的生咖')).toBeTruthy();
  });

  it('search box opens the shared modal with entryPoint=home_hero and its own ref (TC-005)', async () => {
    const user = userEvent.setup();
    render(<HomeHero />);

    const button = screen.getByRole('button', { name: SEARCH_NAME });
    await user.click(button);

    const state = useSearchModalStore.getState();
    expect(state.isOpen).toBe(true);
    expect(state.entryPoint).toBe('home_hero');
    expect(state.triggerRef?.current).toBe(button);
  });

  it('keyboard: Tab to the search box and press Enter opens the modal once (TC-006)', async () => {
    const user = userEvent.setup();
    const open = vi.fn();
    useSearchModalStore.setState({ open });
    render(<HomeHero />);

    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: SEARCH_NAME }));
    await user.keyboard('{Enter}');

    expect(open).toHaveBeenCalledTimes(1);
  });

  it('hero search box and the top artists pill keep separate entry points and refs (TC-007)', async () => {
    const user = userEvent.setup();
    const open = vi.fn();
    useSearchModalStore.setState({ open });
    render(
      <>
        <HomeHero />
        <TopArtistsSection />
      </>
    );

    const pill = screen.getByRole('button', { name: '搜尋藝人' });
    const heroSearch = screen.getByRole('button', { name: SEARCH_NAME });
    await user.click(pill);
    await user.click(heroSearch);

    expect(open.mock.calls[0][0]).toBe('top_artists');
    expect(open.mock.calls[0][1].current).toBe(pill);
    expect(open.mock.calls[1][0]).toBe('home_hero');
    expect(open.mock.calls[1][1].current).toBe(heroSearch);
  });

  it('stays usable when the top artists API fails (TC-010)', async () => {
    const user = userEvent.setup();
    mockTopArtistsQuery = { data: undefined, isLoading: false, isError: true };
    render(
      <>
        <HomeHero />
        <TopArtistsSection />
      </>
    );

    expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy();
    expect(screen.getByText('透過地圖，發現在自己附近的生咖')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: SEARCH_NAME }));
    expect(useSearchModalStore.getState().entryPoint).toBe('home_hero');
  });
});
