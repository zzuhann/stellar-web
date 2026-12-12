import { useQuery } from '@tanstack/react-query';
import { eventsApi } from '@/lib/api';
import { MapDataResponse } from '@/types';
import queryKey, { normalizeMapDataOptions } from './queryKey';

interface MapDataOptions {
  status?: 'active' | 'upcoming' | 'all';
  search?: string;
  artistId?: string;
  region?: string;
  enabled?: boolean;
}

export function useMapData(options: MapDataOptions = {}) {
  const { enabled = true, ...queryOptions } = options;
  const params = normalizeMapDataOptions(queryOptions);
  return useQuery({
    queryKey: queryKey.mapData(params),
    queryFn: async (): Promise<MapDataResponse> => eventsApi.getMapData(params),
    staleTime: 1000 * 60 * 5,
    enabled,
  });
}
