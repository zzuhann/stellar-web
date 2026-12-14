interface MapDataKeyOptions {
  status?: 'active' | 'upcoming' | 'all';
  bounds?: string;
  center?: string;
  zoom?: number;
  search?: string;
  artistId?: string;
  region?: string;
}

// Single normalization for the cache key and the API request: defaults filled,
// undefined dropped (an explicit `status: undefined` must not beat the default), search trimmed
export function normalizeMapDataOptions(options: MapDataKeyOptions): MapDataKeyOptions {
  const defined = Object.fromEntries(
    Object.entries(options).filter(([, value]) => value !== undefined)
  ) as MapDataKeyOptions;
  return { status: 'all', ...defined, search: defined.search?.trim() ?? '' };
}

const queryKey = {
  favorites: (userId?: string) => ['favorites', 'all', userId],
  // Shared by map page prefetch, useMapData and the overview page: a mismatch silently
  // leaves the server HTML without cards while the page still looks fine
  mapData: (options: MapDataKeyOptions) => ['map-data', normalizeMapDataOptions(options)],
  birthdayArtists: (startDate: string, endDate: string) => ['birthday-artists', startDate, endDate],
  weeklyEvents: (startDate: string, endDate: string) => ['weekly-events', startDate, endDate],
  trendingEvents: (limit: number) => ['trending-events', limit],
  reservationEvents: () => ['reservation-events'],
  topArtists: (limit: number) => ['top-artists', limit],
  homeVenues: (limit: number) => ['home-venues', limit],
  adminVenues: (params?: { search?: string; status?: string; page?: number; limit?: number }) =>
    params !== undefined ? ['admin-venues', params] : ['admin-venues'],
  // Search-modal venue lookup; the term is the trimmed input, so it fully identifies the result
  venueSearch: (term: string) => ['venue-search', term],
  venueDetail: (venueId: string) => ['venue-detail', venueId],
  venueTagDictionary: () => ['venue-tag-dictionary'],
  // Separate from the admin key: the card query has its own retry and timeout
  venueCardTagDictionary: () => ['venue-card-tag-dictionary'],
  venues: (params?: {
    region?: string;
    capacityRange?: string;
    search?: string;
    sort?: string;
    page?: number;
    // Only present when sort='distance' (venue-distance-sort) — included so paging/
    // filtering while coords are cached still produces a fresh cache entry per request.
    lat?: number;
    lng?: number;
  }) => ['venues', params],
  artistEvents: (artistId: string) => ['artist-events', artistId],
  // Host preview page: the key is part of the identity (an old key must not reuse a valid result)
  eventPreview: (eventId: string, previewKey: string) => ['event-preview', eventId, previewKey],
  adminEvents: (params: {
    search?: string;
    slug?: string;
    id?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) => ['admin-events', params],
  adminArtists: (params: {
    search?: string;
    slug?: string;
    id?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) => ['admin-artists', params],
};

export default queryKey;
