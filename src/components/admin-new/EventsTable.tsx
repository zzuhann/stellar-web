'use client';

import { useRouter } from 'next/navigation';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { css, cva } from '@/styled-system/css';
import Skeleton from '@/components/ui/Skeleton';
import type { AdminPagination } from '@/lib/api';
import type { CoffeeEvent } from '@/types';
import {
  tableWrapper,
  table,
  thead,
  tr,
  td,
  tdSlug,
  tdDate,
  tdActions,
  actionBtn,
  actionBtnText,
  mobileList,
  mobileRow,
  mobileRowLine1,
  mobileRowTitle,
  mobileRowActions,
  mobileRowLine2,
  mobileRowSlug,
  stateBox,
  retryBtn,
  paginationBar,
  paginationInfo,
  paginationBtns,
  paginationBtn,
  thStatus,
  thDate,
} from './tableStyles';

const thTitle = css({
  paddingX: '3',
  paddingY: '2.5',
  textStyle: 'caption',
  fontWeight: 'semibold',
  color: 'color.text.secondary',
  textAlign: 'left',
  whiteSpace: 'nowrap',
  minWidth: '200px',
});

const thSlug = css({
  paddingX: '3',
  paddingY: '2.5',
  textStyle: 'caption',
  fontWeight: 'semibold',
  color: 'color.text.secondary',
  textAlign: 'left',
  whiteSpace: 'nowrap',
  width: '260px',
});

const thActions = css({
  paddingX: '3',
  paddingY: '2.5',
  textStyle: 'caption',
  fontWeight: 'semibold',
  color: 'color.text.secondary',
  textAlign: 'left',
  whiteSpace: 'nowrap',
  width: '120px',
});

const tdTitle = css({
  paddingX: '3',
  paddingY: '3',
  textStyle: 'bodySmall',
  color: 'color.text.primary',
  verticalAlign: 'middle',
  minWidth: '200px',
});

// ─── Badge ────────────────────────────────────────────────────────────────────

const badge = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    paddingX: '2',
    paddingY: '0.5',
    borderRadius: 'radius.sm',
    textStyle: 'caption',
    fontWeight: 'semibold',
    whiteSpace: 'nowrap',
  },
  variants: {
    status: {
      pending: { background: 'amber.50', color: 'amber.600' },
      approved: { background: 'green.50', color: 'green.700' },
      rejected: { background: 'red.50', color: 'red.700' },
    },
  },
});

const STATUS_LABEL: Record<string, string> = {
  pending: '待審核',
  approved: '已通過',
  rejected: '已拒絕',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(ts: { _seconds: number } | string | undefined): string {
  if (!ts) return '—';
  const date =
    typeof ts === 'string' ? new Date(ts) : new Date((ts as { _seconds: number })._seconds * 1000);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

// ─── Skeleton rows ────────────────────────────────────────────────────────────

function SkeletonTableRows() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <tr key={i} className={tr}>
          <td className={td}>
            <Skeleton width="70%" height="16px" />
          </td>
          <td className={td}>
            <Skeleton width="100px" height="16px" />
          </td>
          <td className={td}>
            <Skeleton width="56px" height="20px" borderRadius="4px" />
          </td>
          <td className={td}>
            <Skeleton width="90px" height="16px" />
          </td>
          <td className={td}>
            <div className={css({ display: 'flex', gap: '1' })}>
              <Skeleton width="32px" height="32px" borderRadius="6px" />
              <Skeleton width="32px" height="32px" borderRadius="6px" />
            </div>
          </td>
        </tr>
      ))}
    </>
  );
}

function SkeletonMobileRows() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className={mobileRow}>
          <div className={mobileRowLine1}>
            <Skeleton width="48px" height="20px" borderRadius="4px" />
            <Skeleton width="60%" height="16px" />
          </div>
          <div className={mobileRowLine2}>
            <Skeleton width="80px" height="14px" />
            <Skeleton width="100px" height="14px" />
          </div>
        </div>
      ))}
    </>
  );
}

// ─── EventsTable ──────────────────────────────────────────────────────────────

interface EventsTableProps {
  events: CoffeeEvent[];
  isLoading: boolean;
  isError: boolean;
  emptyMessage: string;
  debouncedSearch: string;
  onClearSearch: () => void;
  onDelete: (event: CoffeeEvent) => void;
  refetch: () => void;
  pagination: AdminPagination | undefined;
  onPageChange: (page: number) => void;
}

export default function EventsTable({
  events,
  isLoading,
  isError,
  emptyMessage,
  debouncedSearch,
  onClearSearch,
  onDelete,
  refetch,
  pagination,
  onPageChange,
}: EventsTableProps) {
  const router = useRouter();

  return (
    <>
      <div className={tableWrapper}>
        {/* Desktop table */}
        <table className={table} aria-label="活動列表">
          <thead className={thead}>
            <tr>
              <th className={thTitle}>活動名稱</th>
              <th className={thSlug}>Slug</th>
              <th className={thStatus}>狀態</th>
              <th className={thDate}>建立時間</th>
              <th className={thActions}>操作</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <SkeletonTableRows />}
            {!isLoading &&
              !isError &&
              events.map((event) => (
                <tr key={event.id} className={tr}>
                  <td className={tdTitle}>{event.title}</td>
                  <td className={tdSlug}>{event.slug ?? '—'}</td>
                  <td className={td}>
                    <span className={badge({ status: event.status })}>
                      {STATUS_LABEL[event.status] ?? event.status}
                    </span>
                  </td>
                  <td className={tdDate}>{formatDate(event.createdAt)}</td>
                  <td className={tdActions}>
                    <div className={css({ display: 'flex', gap: '1', alignItems: 'center' })}>
                      <button
                        type="button"
                        className={actionBtnText({ variant: 'ghost' })}
                        onClick={() => router.push(`/admin-new/events/${event.id}/edit`)}
                        aria-label={`編輯 ${event.title}`}
                      >
                        <PencilIcon aria-hidden="true" />
                        編輯
                      </button>
                      <button
                        type="button"
                        className={actionBtnText({ variant: 'destructive' })}
                        onClick={() => onDelete(event)}
                        aria-label={`刪除 ${event.title}`}
                      >
                        <TrashIcon aria-hidden="true" />
                        刪除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>

        {/* Mobile list */}
        <div className={mobileList} aria-label="活動列表">
          {isLoading && <SkeletonMobileRows />}
          {!isLoading &&
            !isError &&
            events.map((event) => (
              <div key={event.id} className={mobileRow}>
                <div className={mobileRowLine1}>
                  <span className={badge({ status: event.status })}>
                    {STATUS_LABEL[event.status] ?? event.status}
                  </span>
                  <span className={mobileRowTitle}>{event.title}</span>
                  <div className={mobileRowActions}>
                    <button
                      type="button"
                      className={actionBtn({ variant: 'ghost' })}
                      onClick={() => router.push(`/admin-new/events/${event.id}/edit`)}
                      aria-label={`編輯 ${event.title}`}
                    >
                      <PencilIcon aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={actionBtn({ variant: 'destructive' })}
                      onClick={() => onDelete(event)}
                      aria-label={`刪除 ${event.title}`}
                    >
                      <TrashIcon aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className={mobileRowLine2}>
                  <span className={mobileRowSlug}>{event.slug ?? '—'}</span>
                  <span>·</span>
                  <span>{formatDate(event.createdAt)}</span>
                </div>
              </div>
            ))}
        </div>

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
        {!isLoading && !isError && events.length === 0 && (
          <div className={stateBox}>
            <span>{emptyMessage}</span>
            {debouncedSearch && (
              <button className={retryBtn} onClick={onClearSearch} type="button">
                清除搜尋
              </button>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      {!isLoading && !isError && pagination && pagination.totalPages > 1 && (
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
      )}
    </>
  );
}
