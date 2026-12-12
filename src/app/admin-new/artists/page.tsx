'use client';

import { useState } from 'react';
import { adminApi } from '@/lib/api';
import { revalidatePublicPages } from '@/lib/revalidate';
import queryKey from '@/hooks/queryKey';
import AdminListLayout, { AdminListProviders } from '@/components/admin-new/AdminListShell';
import AdminSearchBar from '@/components/admin-new/AdminSearchBar';
import { useAdminListQuery } from '@/components/admin-new/hooks/useAdminListQuery';
import StatusDropdown from '@/components/admin-new/StatusDropdown';
import SearchFieldDropdown, { type SearchField } from '@/components/admin-new/SearchFieldDropdown';
import DeleteArtistDialog from '@/components/admin-new/DeleteArtistDialog';
import ArtistsTable from '@/components/admin-new/ArtistsTable';
import type { Artist } from '@/types';
import { pageTitle } from '@/components/admin-new/listPageStyles';

// ─── Constants ────────────────────────────────────────────────────────────────

const SEARCH_PLACEHOLDER: Record<SearchField, string> = {
  name: '搜尋名稱...',
  slug: '搜尋 slug（精確比對）',
  id: '搜尋 ID（精確比對）',
};

const EMPTY_MESSAGE_WITH_TERM: Record<SearchField, (term: string) => string> = {
  name: (term) => `找不到符合「${term}」的藝人`,
  slug: (term) => `找不到 slug 為「${term}」的藝人`,
  id: (term) => `找不到 id 為「${term}」的藝人`,
};

// ─── Inner page (needs QueryStateProvider) ────────────────────────────────────

function AdminArtistsInner() {
  const list = useAdminListQuery<Artist>({
    searchFields: true,
    getQueryKey: queryKey.adminArtists,
    fetchPage: (params) => adminApi.getArtists(params).then((r) => r.data),
  });
  const { field, committedSearch } = list;

  const [deleteTarget, setDeleteTarget] = useState<Artist | null>(null);

  async function handleBatchDelete(ids: string[]) {
    await adminApi.deleteArtistsBatch(ids);
    revalidatePublicPages();
    list.refetch();
  }

  const emptyMessage = committedSearch
    ? EMPTY_MESSAGE_WITH_TERM[field](committedSearch)
    : '目前沒有任何藝人';

  return (
    <AdminListLayout
      heading={<h1 className={pageTitle}>藝人列表</h1>}
      controls={
        <>
          <SearchFieldDropdown
            value={field}
            onChange={list.handleFieldChange}
            labels={{ name: '名稱（英文／中文／本名）' }}
          />
          <AdminSearchBar
            value={list.searchInput}
            onChange={list.setSearchInput}
            onCommit={list.handleSearchCommit}
            placeholder={SEARCH_PLACEHOLDER[field]}
            ariaLabel={`以${field === 'name' ? '名稱' : field}搜尋藝人`}
          />
          <StatusDropdown value={list.statusFilter} onChange={list.handleStatusChange} />
        </>
      }
      dialogs={
        deleteTarget && (
          <DeleteArtistDialog
            artist={deleteTarget}
            onClose={() => setDeleteTarget(null)}
            onSuccess={() => setDeleteTarget(null)}
          />
        )
      }
    >
      <ArtistsTable
        artists={list.items}
        isLoading={list.isLoading}
        isError={list.isError}
        emptyMessage={emptyMessage}
        debouncedSearch={committedSearch}
        onClearSearch={list.clearSearch}
        onDelete={setDeleteTarget}
        onBatchDelete={handleBatchDelete}
        refetch={list.refetch}
        pagination={list.pagination}
        onPageChange={list.handlePageChange}
      />
    </AdminListLayout>
  );
}

// ─── Page export ──────────────────────────────────────────────────────────────

export default function AdminArtistsPage() {
  return (
    <AdminListProviders>
      <AdminArtistsInner />
    </AdminListProviders>
  );
}
