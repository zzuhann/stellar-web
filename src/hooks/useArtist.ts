import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { artistsApi } from '@/lib/api';
import { Artist } from '@/types';

// 取得單一藝人資料的 Hook
export const useArtist = (id: string) => {
  return useQuery<Artist, Error>({
    queryKey: ['artist', id],
    queryFn: () => artistsApi.getById(id),
    enabled: !!id, // 只有當 id 存在時才執行查詢
    retry: (failureCount, error) => {
      // 401 不重試：這個 retry 客製化會蓋掉 QueryProvider 的全域規則，要各自補上
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        return false;
      }
      // 如果是 404 錯誤（藝人不存在），不重試
      if (error.message === 'Artist not found') {
        return false;
      }
      // 其他錯誤最多重試 2 次
      return failureCount < 2;
    },
  });
};
