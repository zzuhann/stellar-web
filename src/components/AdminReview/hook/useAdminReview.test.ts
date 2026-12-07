import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import useAdminReview, { parseReviewTab, splitEventsBySource } from './useAdminReview';
import type { CoffeeEvent } from '@/types';
import { artistsApi, eventsApi } from '@/lib/api';
import { revalidatePublicPages } from '@/lib/revalidate';
import showToast from '@/lib/toast';

const invalidateQueriesMock = vi.fn();

vi.mock('@/lib/api', () => ({
  artistsApi: {
    getAll: vi.fn(),
    approve: vi.fn(),
    reject: vi.fn(),
    review: vi.fn(),
    getById: vi.fn(),
    batchReview: vi.fn(),
    update: vi.fn(),
  },
  eventsApi: {
    admin: {
      getPending: vi.fn(),
      approve: vi.fn(),
      reject: vi.fn(),
      batchReview: vi.fn(),
    },
  },
}));

vi.mock('@/lib/revalidate', () => ({
  revalidatePublicPages: vi.fn(),
}));

vi.mock('@/lib/toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@tanstack/react-query', () => ({
  useMutation: <TData, TVariables>(options: {
    mutationFn: (variables: TVariables) => Promise<TData>;
    onSuccess?: (data: TData) => void;
    onError?: (error: unknown) => void;
  }) => ({
    isPending: false,
    mutate: (variables: TVariables) => {
      options
        .mutationFn(variables)
        .then((data) => options.onSuccess?.(data))
        .catch((error) => options.onError?.(error));
    },
  }),
  useQuery: () => ({ data: undefined, isLoading: false, isError: false, refetch: vi.fn() }),
  useQueryClient: () => ({ invalidateQueries: invalidateQueriesMock }),
}));

const approveMock = vi.mocked(artistsApi.approve);
const rejectMock = vi.mocked(artistsApi.reject);
const reviewMock = vi.mocked(artistsApi.review);
const batchReviewMock = vi.mocked(artistsApi.batchReview);
const updateMock = vi.mocked(artistsApi.update);

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useAdminReview artistMutation', () => {
  it('核准單一藝人成功後，清全部公開頁快取', async () => {
    approveMock.mockResolvedValueOnce(undefined);

    const { result } = renderHook(() => useAdminReview());

    await act(async () => {
      result.current.artistMutation.mutate([{ artistId: 'artist-1', status: 'approved' }]);
      await Promise.resolve();
    });

    expect(approveMock).toHaveBeenCalledWith('artist-1', undefined);
    expect(revalidatePublicPages).toHaveBeenCalledTimes(1);
    expect(showToast.success).toHaveBeenCalledWith('審核完成');
  });

  it('拒絕單一藝人成功後，也會清全部公開頁快取', async () => {
    rejectMock.mockResolvedValueOnce(undefined);

    const { result } = renderHook(() => useAdminReview());

    await act(async () => {
      result.current.artistMutation.mutate([
        { artistId: 'artist-2', status: 'rejected', reason: '不符合規則' },
      ]);
      await Promise.resolve();
    });

    expect(rejectMock).toHaveBeenCalledWith('artist-2', { reason: '不符合規則' });
    expect(revalidatePublicPages).toHaveBeenCalledTimes(1);
  });

  it('單筆標記已存在時打 review API，不打 reject', async () => {
    reviewMock.mockResolvedValueOnce(
      undefined as unknown as Awaited<ReturnType<typeof artistsApi.review>>
    );

    const { result } = renderHook(() => useAdminReview());

    await act(async () => {
      result.current.artistMutation.mutate([
        { artistId: 'artist-1', status: 'exists', reason: '藝人已存在' },
      ]);
      await Promise.resolve();
    });

    expect(reviewMock).toHaveBeenCalledWith('artist-1', { status: 'exists' });
    expect(rejectMock).not.toHaveBeenCalled();
    expect(revalidatePublicPages).toHaveBeenCalledTimes(1);
    expect(showToast.success).toHaveBeenCalledWith('審核完成');
  });

  it('單筆拒絕沒填原因時，不帶 fallback 原因', async () => {
    rejectMock.mockResolvedValueOnce(undefined);

    const { result } = renderHook(() => useAdminReview());

    await act(async () => {
      result.current.artistMutation.mutate([{ artistId: 'artist-2', status: 'rejected' }]);
      await Promise.resolve();
    });

    expect(rejectMock).toHaveBeenCalledWith('artist-2', { reason: undefined });
  });

  it('批次審核成功後，清全部公開頁快取', async () => {
    batchReviewMock.mockResolvedValueOnce([]);

    const { result } = renderHook(() => useAdminReview());

    await act(async () => {
      result.current.artistMutation.mutate([
        { artistId: 'artist-1', status: 'approved' },
        { artistId: 'artist-2', status: 'rejected' },
      ]);
      await Promise.resolve();
    });

    expect(batchReviewMock).toHaveBeenCalled();
    expect(revalidatePublicPages).toHaveBeenCalledTimes(1);
  });

  it('勾選在背景重新整理後變成空的：批次送出空陣列不呼叫 API、不顯示錯誤（藝人與生咖）', async () => {
    const { result } = renderHook(() => useAdminReview());

    await act(async () => {
      result.current.artistMutation.mutate([]);
      result.current.eventMutation.mutate([]);
      await Promise.resolve();
    });

    expect(batchReviewMock).not.toHaveBeenCalled();
    expect(rejectMock).not.toHaveBeenCalled();
    expect(eventsApi.admin.batchReview).not.toHaveBeenCalled();
    expect(eventsApi.admin.reject).not.toHaveBeenCalled();
    expect(showToast.error).not.toHaveBeenCalled();
  });

  it('審核 API 失敗時顯示錯誤 toast，不清快取', async () => {
    approveMock.mockRejectedValueOnce(new Error('server error'));

    const { result } = renderHook(() => useAdminReview());

    await act(async () => {
      result.current.artistMutation.mutate([{ artistId: 'artist-1', status: 'approved' }]);
      await Promise.resolve();
    });

    expect(showToast.error).toHaveBeenCalledWith(
      '操作失敗，此筆資料可能已被其他管理員處理，請重新整理頁面'
    );
    expect(revalidatePublicPages).not.toHaveBeenCalled();
  });
});

describe('useAdminReview editArtistMutation', () => {
  it('編輯藝人成功後，清全部公開頁快取（本人投稿編輯與 admin-new 編輯共用）', async () => {
    updateMock.mockResolvedValueOnce(
      undefined as unknown as Awaited<ReturnType<typeof artistsApi.update>>
    );

    const { result } = renderHook(() => useAdminReview());

    await act(async () => {
      result.current.editArtistMutation.mutate({
        artistId: 'artist-1',
        data: { stageName: '新藝名' },
      });
      await Promise.resolve();
    });

    expect(updateMock).toHaveBeenCalledWith('artist-1', { stageName: '新藝名' });
    expect(revalidatePublicPages).toHaveBeenCalledTimes(1);
    expect(showToast.success).toHaveBeenCalledWith('藝人資料已更新');
  });

  it('編輯藝人失敗時不清快取', async () => {
    updateMock.mockRejectedValueOnce(new Error('server error'));

    const { result } = renderHook(() => useAdminReview());

    await act(async () => {
      result.current.editArtistMutation.mutate({ artistId: 'artist-1', data: {} });
      await Promise.resolve();
    });

    expect(showToast.error).toHaveBeenCalledWith('藝人資料更新失敗，請稍後再試');
    expect(revalidatePublicPages).not.toHaveBeenCalled();
  });
});

describe('parseReviewTab', () => {
  it.each([
    ['artists', 'artists'],
    ['events-import', 'events-import'],
    ['events-submission', 'events-submission'],
    [null, 'artists'],
    ['', 'artists'],
    ['foo', 'artists'],
    ['events', 'events-submission'],
  ])('?tab=%s -> %s', (value, expected) => {
    expect(parseReviewTab(value)).toBe(expected);
  });
});

describe('splitEventsBySource', () => {
  const event = (id: string, source?: unknown) => ({ id, source }) as unknown as CoffeeEvent;

  it('只有 source 為 import 才歸匯入，缺值、null、非法值都歸使用者投稿，且每筆只出現一次', () => {
    const all = [
      event('a', 'import'),
      event('b', 'import'),
      event('c', 'submission'),
      event('d'),
      event('e', 'foo'),
      event('f', null),
    ];
    const { importEvents, submissionEvents } = splitEventsBySource(all);

    expect(importEvents.map(({ id }) => id)).toEqual(['a', 'b']);
    expect(submissionEvents.map(({ id }) => id)).toEqual(['c', 'd', 'e', 'f']);
    expect(importEvents.length + submissionEvents.length).toBe(all.length);
  });

  it('尚未載入時回空陣列', () => {
    expect(splitEventsBySource(undefined)).toEqual({ importEvents: [], submissionEvents: [] });
  });
});
