import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  birthdayArtistsQuery,
  topArtistsQuery,
  trendingEventsQuery,
  weeklyEventsQuery,
} from './homeQueries';

const artistsGetAll = vi.fn();
const artistsGetTop = vi.fn();
const eventsGetAll = vi.fn();
const eventsGetTrending = vi.fn();
vi.mock('@/lib/api', () => ({
  artistsApi: {
    getAll: (...a: unknown[]) => artistsGetAll(...a),
    getTop: (...a: unknown[]) => artistsGetTop(...a),
  },
  eventsApi: {
    getAll: (...a: unknown[]) => eventsGetAll(...a),
    getTrending: (...a: unknown[]) => eventsGetTrending(...a),
  },
}));

const run = (options: { queryFn?: unknown }) => (options.queryFn as () => unknown)();

describe('home query options', () => {
  beforeEach(() => vi.clearAllMocks());

  it('birthday artists: key, params and 5 min staleTime', () => {
    const q = birthdayArtistsQuery('2026-01-05', '2026-01-11');
    expect(q.queryKey).toEqual(['birthday-artists', '2026-01-05', '2026-01-11']);
    expect(q.staleTime).toBe(5 * 60 * 1000);
    run(q);
    expect(artistsGetAll).toHaveBeenCalledWith({
      status: 'approved',
      birthdayStartDate: '2026-01-05',
      birthdayEndDate: '2026-01-11',
      sortBy: 'coffeeEventCount',
      sortOrder: 'desc',
    });
  });

  it('weekly events: key, params and 5 min staleTime', () => {
    const q = weeklyEventsQuery('a', 'b');
    expect(q.queryKey).toEqual(['weekly-events', 'a', 'b']);
    expect(q.staleTime).toBe(5 * 60 * 1000);
    run(q);
    expect(eventsGetAll).toHaveBeenCalledWith({
      status: 'approved',
      startTimeFrom: 'a',
      startTimeTo: 'b',
      sortBy: 'startTime',
      sortOrder: 'asc',
    });
  });

  it('trending events and top artists: key, limit and 6 h staleTime', () => {
    const t = trendingEventsQuery(10);
    expect(t.queryKey).toEqual(['trending-events', 10]);
    expect(t.staleTime).toBe(6 * 60 * 60 * 1000);
    run(t);
    expect(eventsGetTrending).toHaveBeenCalledWith(10);

    const a = topArtistsQuery(50);
    expect(a.queryKey).toEqual(['top-artists', 50]);
    expect(a.staleTime).toBe(6 * 60 * 60 * 1000);
    run(a);
    expect(artistsGetTop).toHaveBeenCalledWith(50);
  });
});
