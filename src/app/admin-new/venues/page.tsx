'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PlusIcon } from '@heroicons/react/24/outline';
import { css } from '@/styled-system/css';
import { adminApi, venueApi, handleApiError } from '@/lib/api';
import { revalidatePublicPages } from '@/lib/revalidate';
import queryKey from '@/hooks/queryKey';
import AdminListLayout, { AdminListProviders } from '@/components/admin-new/AdminListShell';
import AdminSearchBar from '@/components/admin-new/AdminSearchBar';
import { useAdminListQuery } from '@/components/admin-new/hooks/useAdminListQuery';
import StatusDropdown from '@/components/admin-new/StatusDropdown';
import VenuesTable from '@/components/admin-new/VenuesTable';
import VenueBatchActionBar, {
  type VenueBatchAction,
} from '@/components/admin-new/VenueBatchActionBar';
import { useVenueBatchMutation } from '@/components/admin-new/hooks/useVenueBatchMutation';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import type { Venue } from '@/types';
import { pageTitle } from '@/components/admin-new/listPageStyles';

const titleRow = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '3',
});

const addBtn = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1.5',
  paddingX: '3',
  paddingY: '2',
  borderRadius: 'radius.md',
  background: 'stellarBlue.600',
  color: 'white',
  textStyle: 'caption',
  fontWeight: 'semibold',
  textDecoration: 'none',
  transition: 'background 0.15s ease',
  '&:hover': { background: 'stellarBlue.700' },
  '& svg': { width: '15px', height: '15px' },
});

// ─── Batch dialog config ──────────────────────────────────────────────────────

const BATCH_DIALOG_CONFIG: Record<
  VenueBatchAction,
  { title: string; description: (n: number) => string; confirmVariant: 'destructive' | 'primary' }
> = {
  approve: {
    title: '批次審核通過',
    description: (n) => `確認將 ${n} 個場地審核通過並上架？`,
    confirmVariant: 'primary',
  },
  reject: {
    title: '批次拒絕',
    description: (n) => `確認拒絕 ${n} 個場地？拒絕後場地不會上架。`,
    confirmVariant: 'destructive',
  },
  offline: {
    title: '批次下架',
    description: (n) => `確認將 ${n} 個場地下架？`,
    confirmVariant: 'destructive',
  },
  online: {
    title: '批次上架',
    description: (n) => `確認將 ${n} 個場地上架？`,
    confirmVariant: 'primary',
  },
};

// ─── Status options for venues ────────────────────────────────────────────────

const VENUE_STATUS_OPTIONS = [
  { value: '', label: '全部狀態' },
  { value: 'pending', label: '審核中' },
  { value: 'active', label: '上架中' },
  { value: 'inactive', label: '已下架' },
  { value: 'rejected', label: '已拒絕' },
];

// ─── Inner page ───────────────────────────────────────────────────────────────

function AdminVenuesInner() {
  const queryClient = useQueryClient();

  const list = useAdminListQuery<Venue>({
    searchFields: false,
    getQueryKey: queryKey.adminVenues,
    fetchPage: (params) => adminApi.getVenues(params).then((r) => r.data),
  });
  const { items: venues, committedSearch } = list;

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchAction, setBatchAction] = useState<VenueBatchAction | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Venue | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // ─── Batch action mutation ─────────────────────────────────────────────────

  const batchMutation = useVenueBatchMutation(selectedIds, {
    onError: setBatchError,
  });

  // ─── Delete mutation ───────────────────────────────────────────────────────

  const deleteMutation = useMutation({
    mutationFn: (id: string) => venueApi.permanentDeleteVenue(id),
    onSuccess: () => {
      revalidatePublicPages();
      queryClient.invalidateQueries({ queryKey: queryKey.adminVenues() });
      setDeleteTarget(null);
      setDeleteError(null);
    },
    onError: (err) => {
      setDeleteError(handleApiError(err));
    },
  });

  // ─── Handlers ─────────────────────────────────────────────────────────────

  function handleToggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function handleToggleSelectAll() {
    const allIds = venues.map((v) => v.id);
    const allSelected = allIds.every((id) => selectedIds.has(id));
    if (allSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        allIds.forEach((id) => next.delete(id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        allIds.forEach((id) => next.add(id));
        return next;
      });
    }
  }

  const selectedVenues = venues.filter((v) => selectedIds.has(v.id));

  const emptyMessage = committedSearch
    ? `找不到符合「${committedSearch}」的場地`
    : '目前沒有任何場地';

  return (
    <AdminListLayout
      heading={
        <div className={titleRow}>
          <h1 className={pageTitle}>場地列表</h1>
          <Link href="/admin-new/venues/new" className={addBtn}>
            <PlusIcon aria-hidden="true" />
            新增場地
          </Link>
        </div>
      }
      controls={
        <>
          <AdminSearchBar
            value={list.searchInput}
            onChange={list.setSearchInput}
            onCommit={list.handleSearchCommit}
            placeholder="搜尋場地名稱"
            ariaLabel="搜尋場地名稱"
          />
          <StatusDropdown
            value={list.statusFilter}
            onChange={list.handleStatusChange}
            options={VENUE_STATUS_OPTIONS}
          />
        </>
      }
      dialogs={
        <>
          <ConfirmDialog
            open={batchAction !== null}
            title={batchAction ? BATCH_DIALOG_CONFIG[batchAction].title : ''}
            description={
              batchAction ? BATCH_DIALOG_CONFIG[batchAction].description(selectedIds.size) : ''
            }
            confirmLabel="確認"
            confirmVariant={
              batchAction ? BATCH_DIALOG_CONFIG[batchAction].confirmVariant : 'primary'
            }
            onConfirm={() => {
              if (batchAction)
                batchMutation.mutate(batchAction, {
                  onSuccess: () => {
                    setSelectedIds(new Set());
                    setBatchAction(null);
                    setBatchError(null);
                  },
                });
            }}
            onClose={() => {
              setBatchAction(null);
              setBatchError(null);
            }}
            isLoading={batchMutation.isPending}
            error={batchError}
          />

          <ConfirmDialog
            open={deleteTarget !== null}
            title="確認永久刪除場地？"
            description="此操作無法復原。場地資料將從系統中完全移除。若該場地有關聯的活動紀錄，系統將拒絕刪除。"
            confirmLabel="永久刪除"
            onConfirm={() => {
              if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
            }}
            onClose={() => {
              setDeleteTarget(null);
              setDeleteError(null);
            }}
            isLoading={deleteMutation.isPending}
            error={deleteError}
          />
        </>
      }
    >
      <VenueBatchActionBar
        selectedVenues={selectedVenues}
        onClearSelection={() => setSelectedIds(new Set())}
        onBatchAction={(action) => setBatchAction(action)}
        isLoading={batchMutation.isPending}
      />

      <VenuesTable
        venues={venues}
        isLoading={list.isLoading}
        isError={list.isError}
        emptyMessage={emptyMessage}
        debouncedSearch={committedSearch}
        onClearSearch={list.clearSearch}
        onDelete={(venue) => {
          setDeleteError(null);
          setDeleteTarget(venue);
        }}
        refetch={list.refetch}
        pagination={list.pagination}
        onPageChange={list.handlePageChange}
        selectedIds={selectedIds}
        onToggleSelect={handleToggleSelect}
        onToggleSelectAll={handleToggleSelectAll}
        isBatchLoading={batchMutation.isPending}
      />
    </AdminListLayout>
  );
}

// ─── Page export ──────────────────────────────────────────────────────────────

export default function AdminVenuesPage() {
  return (
    <AdminListProviders>
      <AdminVenuesInner />
    </AdminListProviders>
  );
}
