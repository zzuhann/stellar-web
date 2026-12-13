import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HomePage from './index';
import { useSearchModalStore } from '@/store/useSearchModalStore';

// Only the SearchSection wiring is under test: stub data hooks and unrelated sections, keep the real BirthdayTab.
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));
vi.mock('@/lib/auth-context', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/components/HomePage/components/TrendingEventsSection', () => ({ default: () => null }));
vi.mock('@/components/HomePage/components/ReservationSection', () => ({ default: () => null }));
vi.mock('@/components/HomePage/components/TopArtistsSection', () => ({ default: () => null }));
vi.mock('@/components/HomePage/components/HomeVenuesSection', () => ({ default: () => null }));
vi.mock('@/components/HomePage/components/WeekNavigation', () => ({ default: () => null }));
vi.mock('@/components/HomePage/components/EventsTab', () => ({ default: () => null }));
vi.mock('@/components/HomePage/hook/useWeekNavigation', () => ({
  default: () => ({
    currentWeekStart: new Date(),
    currentWeekEnd: new Date(),
    isCurrentWeek: true,
    goToPreviousWeek: vi.fn(),
    goToNextWeek: vi.fn(),
  }),
}));
vi.mock('@/components/HomePage/hook/useTabState', () => ({
  default: () => ({ activeTab: 'birthday', handleTabChange: vi.fn() }),
}));
vi.mock('@/components/HomePage/hook/useBirthdayArtists', () => ({
  default: () => ({ weekBirthdayArtists: [], isLoading: false }),
}));
vi.mock('@/components/HomePage/hook/useWeeklyEvents', () => ({
  default: () => ({ weeklyEvents: [], isLoading: false }),
}));

describe('HomePage SearchSection entry point', () => {
  beforeEach(() =>
    useSearchModalStore.setState({ isOpen: false, entryPoint: null, triggerRef: null })
  );
  afterEach(cleanup);

  it('opens the search modal as search_section with focus returning to the section button', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const button = screen.getByRole('button', { name: '搜尋藝人、團體、角色的生日應援' });
    await user.click(button);

    const state = useSearchModalStore.getState();
    expect(state.isOpen).toBe(true);
    expect(state.entryPoint).toBe('search_section');
    expect(state.triggerRef?.current).toBe(button);
  });
});
