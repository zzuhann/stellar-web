import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { artistsApi, eventsApi, handleApiError } from '@/lib/api';
import { revalidatePublicPages } from '@/lib/revalidate';
import showToast from '@/lib/toast';
import type { CoffeeEvent, UpdateArtistRequest } from '@/types';

const artistKey = ['admin-new', 'review', 'artists'];
const eventKey = ['admin-new', 'review', 'events'];

export type ReviewTab = 'artists' | 'events-import' | 'events-submission';

// Unknown values fall back to artists; legacy `events` maps to submission
export function parseReviewTab(value: string | null): ReviewTab {
  if (value === 'events-import' || value === 'events-submission') return value;
  if (value === 'events') return 'events-submission';
  return 'artists';
}

// Anything that is not explicitly `import` (missing, null, unknown) counts as submission,
// so pending events never disappear while the backend does not return `source` yet
export function splitEventsBySource(events: CoffeeEvent[] | undefined) {
  const importEvents: CoffeeEvent[] = [];
  const submissionEvents: CoffeeEvent[] = [];
  for (const event of events ?? []) {
    (event.source === 'import' ? importEvents : submissionEvents).push(event);
  }
  return { importEvents, submissionEvents };
}

export default function useAdminReview() {
  const queryClient = useQueryClient();
  const artists = useQuery({
    queryKey: artistKey,
    queryFn: () => artistsApi.getAll({ status: 'pending', sortBy: 'createdAt', sortOrder: 'asc' }),
    staleTime: 30 * 1000,
  });
  const events = useQuery({
    queryKey: eventKey,
    queryFn: eventsApi.admin.getPending,
    staleTime: 30 * 1000,
  });

  const { importEvents, submissionEvents } = useMemo(
    () => splitEventsBySource(events.data),
    [events.data]
  );

  const artistMutation = useMutation({
    mutationFn: async (
      updates: Array<{
        artistId: string;
        status: 'approved' | 'rejected' | 'exists';
        groupNames?: string[];
        reason?: string;
      }>
    ) => {
      // Selection can shrink to nothing if another admin handled the items during a refetch
      if (updates.length === 0) return;
      if (updates.length > 1) {
        await artistsApi.batchReview(updates);
        return;
      }

      if (updates[0].status === 'approved') {
        await artistsApi.approve(updates[0].artistId, updates[0].groupNames);
        return;
      }
      if (updates[0].status === 'exists') {
        await artistsApi.review(updates[0].artistId, { status: 'exists' });
        return;
      }
      await artistsApi.reject(updates[0].artistId, { reason: updates[0].reason });
    },
    onSuccess: () => {
      revalidatePublicPages();
      queryClient.invalidateQueries({ queryKey: artistKey });
      queryClient.invalidateQueries({ queryKey: ['top-artists'] });
      showToast.success('審核完成');
    },
    onError: () => showToast.error('操作失敗，此筆資料可能已被其他管理員處理，請重新整理頁面'),
  });

  const editArtistMutation = useMutation({
    mutationFn: ({ artistId, data }: { artistId: string; data: UpdateArtistRequest }) =>
      artistsApi.update(artistId, data),
    onSuccess: () => {
      // 後端編輯已上架藝人不會改回待審狀態，仍屬公開可見資料變動，一律清快取
      revalidatePublicPages();
      queryClient.invalidateQueries({ queryKey: artistKey });
      showToast.success('藝人資料已更新');
    },
    onError: () => showToast.error('藝人資料更新失敗，請稍後再試'),
  });

  const eventMutation = useMutation({
    mutationFn: async (
      updates: Array<{ eventId: string; status: 'approved' | 'rejected'; reason?: string }>
    ) => {
      if (updates.length === 0) return;
      if (updates.length > 1) {
        await eventsApi.admin.batchReview(updates);
        return;
      }
      if (updates[0].status === 'approved') {
        await eventsApi.admin.approve(updates[0].eventId);
        return;
      }
      await eventsApi.admin.reject(updates[0].eventId, { reason: updates[0].reason });
    },
    onSuccess: () => {
      revalidatePublicPages();
      queryClient.invalidateQueries({ queryKey: eventKey });
      queryClient.invalidateQueries({ queryKey: ['venues'] });
      queryClient.invalidateQueries({ queryKey: ['home-venues'] });
      queryClient.invalidateQueries({ queryKey: ['top-artists'] });
      showToast.success('審核完成');
    },
    onError: () => showToast.error('操作失敗，此筆資料可能已被其他管理員處理，請重新整理頁面'),
  });

  // 重新產生預覽連結：舊連結馬上失效。直接把新 key 寫進快取，列表不用整個重抓
  const regeneratePreviewKeyMutation = useMutation({
    mutationFn: (eventId: string) => eventsApi.admin.regeneratePreviewKey(eventId),
    onSuccess: ({ id, previewKey }) => {
      queryClient.setQueryData<CoffeeEvent[]>(eventKey, (current) =>
        current?.map((event) => (event.id === id ? { ...event, previewKey } : event))
      );
      showToast.success('已重新產生連結，舊連結已失效');
    },
    onError: (error) => showToast.error(handleApiError(error, '重新產生連結失敗，請稍後再試')),
  });

  return {
    artists,
    events,
    importEvents,
    submissionEvents,
    artistMutation,
    editArtistMutation,
    eventMutation,
    regeneratePreviewKeyMutation,
  };
}
