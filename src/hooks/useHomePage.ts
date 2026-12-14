import { useQuery } from '@tanstack/react-query';
import { venueApi } from '@/lib/api';
import queryKey from './queryKey';
import {
  birthdayArtistsQuery,
  topArtistsQuery,
  trendingEventsQuery,
  weeklyEventsQuery,
} from './homeQueries';

export const useBirthdayArtistsQuery = (
  startDate: string,
  endDate: string,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    ...birthdayArtistsQuery(startDate, endDate),
    gcTime: 1000 * 60 * 15,
    enabled: options?.enabled,
  });
};

export const useTrendingEventsQuery = (limit = 10) => {
  return useQuery({
    ...trendingEventsQuery(limit),
    gcTime: 1000 * 60 * 60 * 7,
    select: (data) => data.events,
  });
};

export const useTopArtistsQuery = (limit = 10) => {
  return useQuery({
    ...topArtistsQuery(limit),
    gcTime: 1000 * 60 * 60 * 7,
  });
};

export const useRandomVenuesQuery = (limit = 10) => {
  return useQuery({
    queryKey: queryKey.homeVenues(limit),
    queryFn: () => venueApi.getVenues({ sort: 'random', limit }),
    select: (data) => data.venues,
    staleTime: 0,
    gcTime: 0,
    // reshuffle only on mount/navigation, not on tab focus (avoids card jumps + inflated view events)
    refetchOnWindowFocus: false,
  });
};

export const useWeeklyEventsQuery = (
  startDate: string,
  endDate: string,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    ...weeklyEventsQuery(startDate, endDate),
    gcTime: 1000 * 60 * 15,
    enabled: options?.enabled,
  });
};
