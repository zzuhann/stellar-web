'use client';

import type { ReactNode } from 'react';
import type { Pagination } from '@/types';
import {
  stateBox,
  retryBtn,
  paginationBar,
  paginationInfo,
  paginationBtns,
  paginationBtn,
} from './tableStyles';

interface AdminTableStatesProps {
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  emptyMessage: string;
  debouncedSearch: string;
  onClearSearch: () => void;
  refetch: () => void;
  // Shown in the empty state instead of "clear search" when there is no search term
  emptyAction?: ReactNode;
}

export function AdminTableStates({
  isLoading,
  isError,
  isEmpty,
  emptyMessage,
  debouncedSearch,
  onClearSearch,
  refetch,
  emptyAction,
}: AdminTableStatesProps) {
  return (
    <>
      {/* Error state */}
      {isError && (
        <div className={stateBox} role="alert">
          <span>載入資料失敗，請確認網路連線後重試</span>
          <button className={retryBtn} onClick={() => refetch()} type="button">
            重試
          </button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && isEmpty && (
        <div className={stateBox}>
          <span>{emptyMessage}</span>
          {debouncedSearch ? (
            <button className={retryBtn} onClick={onClearSearch} type="button">
              清除搜尋
            </button>
          ) : (
            emptyAction
          )}
        </div>
      )}
    </>
  );
}

interface AdminTablePaginationProps {
  isLoading: boolean;
  isError: boolean;
  pagination: Pagination | undefined;
  onPageChange: (page: number) => void;
}

export function AdminTablePagination({
  isLoading,
  isError,
  pagination,
  onPageChange,
}: AdminTablePaginationProps) {
  if (isLoading || isError || !pagination || !(pagination.totalPages > 1)) return null;

  return (
    <div className={paginationBar}>
      <span className={paginationInfo}>
        第 {pagination.page} 頁，共 {pagination.totalPages} 頁・共 {pagination.total} 筆
      </span>
      <div className={paginationBtns}>
        <button
          className={paginationBtn()}
          disabled={pagination.page <= 1}
          onClick={() => onPageChange(pagination.page - 1)}
          type="button"
        >
          上一頁
        </button>
        <button
          className={paginationBtn()}
          disabled={pagination.page >= pagination.totalPages}
          onClick={() => onPageChange(pagination.page + 1)}
          type="button"
        >
          下一頁
        </button>
      </div>
    </div>
  );
}
