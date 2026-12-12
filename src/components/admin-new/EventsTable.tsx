'use client';

import { useRouter } from 'next/navigation';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { css } from '@/styled-system/css';
import Skeleton from '@/components/ui/Skeleton';
import type { CoffeeEvent, Pagination } from '@/types';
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
  thStatus,
  thDate,
  statusBadge,
} from './tableStyles';
import { AdminTableStates, AdminTablePagination } from './AdminTableFooter';
import { formatAdminDate, REVIEW_STATUS_LABEL } from './adminTableHelpers';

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

// ─── Helpers ──────────────────────────────────────────────────────────────────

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
  pagination: Pagination | undefined;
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
                    <span className={statusBadge({ status: event.status })}>
                      {REVIEW_STATUS_LABEL[event.status] ?? event.status}
                    </span>
                  </td>
                  <td className={tdDate}>{formatAdminDate(event.createdAt)}</td>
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
                  <span className={statusBadge({ status: event.status })}>
                    {REVIEW_STATUS_LABEL[event.status] ?? event.status}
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
                  <span>{formatAdminDate(event.createdAt)}</span>
                </div>
              </div>
            ))}
        </div>

        <AdminTableStates
          isLoading={isLoading}
          isError={isError}
          isEmpty={events.length === 0}
          emptyMessage={emptyMessage}
          debouncedSearch={debouncedSearch}
          onClearSearch={onClearSearch}
          refetch={refetch}
        />
      </div>

      <AdminTablePagination
        isLoading={isLoading}
        isError={isError}
        pagination={pagination}
        onPageChange={onPageChange}
      />
    </>
  );
}
