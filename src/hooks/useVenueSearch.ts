import { useQuery } from '@tanstack/react-query';
import { venueApi } from '@/lib/api';
import queryKey from '@/hooks/queryKey';

export const VENUE_SEARCH_LIMIT = 3;

// `enabled` must carry the entry-point decision: a disabled query still returns its cache, so callers must not read data without checking it themselves.
export const useVenueSearch = (query: string, enabled: boolean) => {
  const term = query.trim();

  return useQuery({
    queryKey: queryKey.venueSearch(term),
    queryFn: () => venueApi.getVenues({ search: term, limit: VENUE_SEARCH_LIMIT }),
    enabled: enabled && term.length > 0,
    // Venues are an add-on: a failure is shown as "no venues", so retrying only delays the artist-less case
    retry: false,
    // Offline must fail fast instead of pausing forever, otherwise the artist-less result never decides
    networkMode: 'always',
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
  });
};
