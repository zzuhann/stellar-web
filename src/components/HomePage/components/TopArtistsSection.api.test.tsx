import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { server } from '@/test/server';
import queryKey from '@/hooks/queryKey';
import HomeHero from './HomeHero';
import TopArtistsSection from './TopArtistsSection';
import { useSearchModalStore } from '@/store/useSearchModalStore';

// homepage-hero qa.md R5 (TC-008～010): real useTopArtistsQuery against a mocked API, so a change in
// error handling that leaves the section stuck on its skeleton would fail here.

vi.mock('@/lib/firebase', () => ({ auth: { currentUser: null } }));

vi.mock('@/lib/auth-context', () => ({
  useAuth: () => ({ user: null }),
}));

// The carousel (Swiper) only renders while loading; these cases assert what's left once loading ends.
vi.mock('./TopArtistCarousel', () => ({
  default: () => <div data-testid="top-artist-carousel" />,
}));

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  cleanup();
  useSearchModalStore.setState({ isOpen: false, entryPoint: null, triggerRef: null });
});
afterAll(() => server.close());

const renderWithQuery = (ui: ReactNode) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return {
    queryClient,
    ...render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>),
  };
};

// TopArtistsSection queries the top 50.
const topArtistsState = (queryClient: QueryClient) =>
  queryClient.getQueryState(queryKey.topArtists(50));

// Pin the order: loading UI first, then the settled query, then the empty DOM. Without this, a section that
// hides itself while still loading (and shows an empty shell later) would pass.
const expectLoadingThenSettled = async (
  queryClient: QueryClient,
  settled: Record<string, unknown>
) => {
  expect(screen.getByTestId('top-artist-carousel')).toBeTruthy();
  await waitFor(() => expect(topArtistsState(queryClient)).toMatchObject(settled));
};

describe('TopArtistsSection when the API has nothing to show', () => {
  it('renders nothing when the API returns no artists (TC-008)', async () => {
    server.use(http.get('*/artists/top', () => HttpResponse.json([])));
    const { container, queryClient } = renderWithQuery(<TopArtistsSection />);

    await expectLoadingThenSettled(queryClient, { status: 'success', data: [] });
    await waitFor(() => expect(container.innerHTML).toBe(''));
    expect(screen.queryByRole('button', { name: '搜尋藝人' })).toBeNull();
  });

  it('renders nothing and throws nothing when the API fails (TC-009)', async () => {
    server.use(http.get('*/artists/top', () => new HttpResponse(null, { status: 500 })));
    const { container, queryClient } = renderWithQuery(<TopArtistsSection />);

    await expectLoadingThenSettled(queryClient, {
      status: 'error',
      error: { response: { status: 500 } },
    });
    await waitFor(() => expect(container.innerHTML).toBe(''));
  });

  it('keeps the hero headline, subtitle and search box usable when the API fails (TC-010)', async () => {
    const user = userEvent.setup();
    server.use(http.get('*/artists/top', () => new HttpResponse(null, { status: 500 })));
    const { queryClient } = renderWithQuery(
      <>
        <HomeHero />
        <TopArtistsSection />
      </>
    );

    await expectLoadingThenSettled(queryClient, {
      status: 'error',
      error: { response: { status: 500 } },
    });
    await waitFor(() => expect(screen.queryByRole('heading', { level: 2 })).toBeNull());
    expect(screen.queryByTestId('top-artist-carousel')).toBeNull();
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy();
    expect(screen.getByText('透過地圖，發現在自己附近的生咖')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: '搜尋藝人、團體或角色' }));
    expect(useSearchModalStore.getState().entryPoint).toBe('home_hero');
  });
});
