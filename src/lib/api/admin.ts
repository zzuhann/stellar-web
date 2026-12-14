import { CoffeeEvent, Artist, Venue, Pagination } from '@/types';
import api from './client';

export const adminApi = {
  getEvents: (params: {
    search?: string;
    slug?: string;
    id?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) => api.get<{ data: CoffeeEvent[]; pagination: Pagination }>('/admin/events', { params }),

  getArtists: (params: {
    search?: string;
    slug?: string;
    id?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) => api.get<{ data: Artist[]; pagination: Pagination }>('/admin/artists', { params }),

  deleteArtistsBatch: (ids: string[]) =>
    api.delete<{ deleted: number }>('/admin/artists/batch', { data: { ids } }),

  deleteArtist: (id: string) => api.delete<{ message: string }>(`/artists/${id}`),

  getVenues: (params: { search?: string; status?: string; page?: number; limit?: number }) =>
    api.get<{ data: Venue[]; pagination: Pagination }>('/admin/venues', { params }),
};
