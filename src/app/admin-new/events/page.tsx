'use client';

import { useState } from 'react';
import Link from 'next/link';
import { css } from '@/styled-system/css';
import { adminApi } from '@/lib/api';
import queryKey from '@/hooks/queryKey';
import AdminListLayout, { AdminListProviders } from '@/components/admin-new/AdminListShell';
import AdminSearchBar from '@/components/admin-new/AdminSearchBar';
import { useAdminListQuery } from '@/components/admin-new/hooks/useAdminListQuery';
import StatusDropdown from '@/components/admin-new/StatusDropdown';
import SearchFieldDropdown, { type SearchField } from '@/components/admin-new/SearchFieldDropdown';
import DeleteEventDialog from '@/components/admin-new/DeleteEventDialog';
import EventsTable from '@/components/admin-new/EventsTable';
import type { CoffeeEvent } from '@/types';
import { pageTitle } from '@/components/admin-new/listPageStyles';

const titleRow = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: '2',
});

const importLinkButton = css({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: '44px',
  paddingY: '2',
  paddingX: '4',
  border: '1px solid',
  borderColor: 'color.primary',
  borderRadius: 'radius.md',
  color: 'color.primary',
  textStyle: 'bodySmall',
  fontWeight: 'medium',
  textDecoration: 'none',
  '&:hover': { background: 'alpha.primary.10' },
});

// ─── Constants ────────────────────────────────────────────────────────────────

const SEARCH_PLACEHOLDER: Record<SearchField, string> = {
  name: '搜尋活動名稱...',
  slug: '搜尋 slug（精確比對）',
  id: '搜尋 ID（精確比對）',
};

const EMPTY_MESSAGE_WITH_TERM: Record<SearchField, (term: string) => string> = {
  name: (term) => `找不到符合「${term}」的活動`,
  slug: (term) => `找不到 slug 為「${term}」的活動`,
  id: (term) => `找不到 id 為「${term}」的活動`,
};

// ─── Inner page (needs QueryStateProvider) ────────────────────────────────────

function AdminEventsInner() {
  const list = useAdminListQuery<CoffeeEvent>({
    searchFields: true,
    getQueryKey: queryKey.adminEvents,
    fetchPage: (params) => adminApi.getEvents(params).then((r) => r.data),
  });
  const { field, committedSearch } = list;

  const [deleteTarget, setDeleteTarget] = useState<CoffeeEvent | null>(null);

  const emptyMessage = committedSearch
    ? EMPTY_MESSAGE_WITH_TERM[field](committedSearch)
    : '目前沒有任何活動';

  return (
    <AdminListLayout
      heading={
        <div className={titleRow}>
          <h1 className={pageTitle}>活動列表</h1>
          <Link href="/admin-new/events/import" className={importLinkButton}>
            貼文匯入
          </Link>
        </div>
      }
      controls={
        <>
          <SearchFieldDropdown value={field} onChange={list.handleFieldChange} />
          <AdminSearchBar
            value={list.searchInput}
            onChange={list.setSearchInput}
            onCommit={list.handleSearchCommit}
            placeholder={SEARCH_PLACEHOLDER[field]}
            ariaLabel={`以${field === 'name' ? '名稱' : field}搜尋活動`}
          />
          <StatusDropdown value={list.statusFilter} onChange={list.handleStatusChange} />
        </>
      }
      dialogs={
        deleteTarget && (
          <DeleteEventDialog
            event={deleteTarget}
            onClose={() => setDeleteTarget(null)}
            onSuccess={() => setDeleteTarget(null)}
          />
        )
      }
    >
      <EventsTable
        events={list.items}
        isLoading={list.isLoading}
        isError={list.isError}
        emptyMessage={emptyMessage}
        debouncedSearch={committedSearch}
        onClearSearch={list.clearSearch}
        onDelete={setDeleteTarget}
        refetch={list.refetch}
        pagination={list.pagination}
        onPageChange={list.handlePageChange}
      />
    </AdminListLayout>
  );
}

// ─── Page export ──────────────────────────────────────────────────────────────

export default function AdminEventsPage() {
  return (
    <AdminListProviders>
      <AdminEventsInner />
    </AdminListProviders>
  );
}
