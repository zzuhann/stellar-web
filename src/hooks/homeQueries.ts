import { queryOptions } from '@tanstack/react-query';
import { artistsApi, eventsApi } from '@/lib/api';
import queryKey from './queryKey';

// Shared by the server prefetch and client hooks (key and queryFn must match); gcTime stays client-only to avoid server timers.
export const birthdayArtistsQuery = (startDate: string, endDate: string) =>
  queryOptions({
    queryKey: queryKey.birthdayArtists(startDate, endDate),
    queryFn: () =>
      artistsApi.getAll({
        status: 'approved',
        birthdayStartDate: startDate,
        birthdayEndDate: endDate,
        sortBy: 'coffeeEventCount',
        sortOrder: 'desc',
      }),
    staleTime: 1000 * 60 * 5,
  });

export const weeklyEventsQuery = (startDate: string, endDate: string) =>
  queryOptions({
    queryKey: queryKey.weeklyEvents(startDate, endDate),
    queryFn: () =>
      eventsApi.getAll({
        status: 'approved',
        startTimeFrom: startDate,
        startTimeTo: endDate,
        sortBy: 'startTime',
        sortOrder: 'asc',
      }),
    staleTime: 1000 * 60 * 5,
  });

export const trendingEventsQuery = (limit: number) =>
  queryOptions({
    queryKey: queryKey.trendingEvents(limit),
    queryFn: () => eventsApi.getTrending(limit),
    staleTime: 1000 * 60 * 60 * 6, // 對應後端 cache TTL
  });

export const topArtistsQuery = (limit: number) =>
  queryOptions({
    queryKey: queryKey.topArtists(limit),
    queryFn: () => artistsApi.getTop(limit),
    staleTime: 1000 * 60 * 60 * 6,
  });
