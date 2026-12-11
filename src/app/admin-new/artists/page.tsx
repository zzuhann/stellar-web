'use client';

import { useState, Suspense } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useQueryState, parseAsInt } from '@/hooks/useQueryState';
import { QueryStateProvider, useQueryStateContextMergeUpdates } from '@/hooks/useQueryStateContext';
import { adminApi } from '@/lib/api';
import { revalidatePublicPages } from '@/lib/revalidate';
import queryKey from '@/hooks/queryKey';
import AdminSidebar from '@/components/admin-new/AdminSidebar';
import StatusDropdown from '@/components/admin-new/StatusDropdown';
import SearchFieldDropdown, { type SearchField } from '@/components/admin-new/SearchFieldDropdown';
import DeleteArtistDialog from '@/components/admin-new/DeleteArtistDialog';
import ArtistsTable from '@/components/admin-new/ArtistsTable';
import type { Artist } from '@/types';
import {
  pageWrapper,
  mainContent,
  topBar,
  pageTitle,
  controlRow,
  searchWrapper,
  searchIcon,
  searchInputStyle,
} from '@/components/admin-new/listPageStyles';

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
  const { mergeUpdates } = useQueryStateContextMergeUpdates();

  const [searchInput, setSearchInput] = useState('');
  const [committedSearch, setCommittedSearch] = useState('');
  const [searchField, setSearchField] = useQueryState<SearchField>('field', {
    defaultValue: 'name',
  });
  const [statusFilter, setStatusFilter] = useQueryState('status', { defaultValue: '' });
  const [page, setPage] = useQueryState('page', { parse: parseAsInt, defaultValue: 1 });

  const [deleteTarget, setDeleteTarget] = useState<Artist | null>(null);

  const field = searchField ?? 'name';
  const searchValue = committedSearch || undefined;

  const params = {
    search: field === 'name' ? searchValue : undefined,
    slug: field === 'slug' ? searchValue : undefined,
    id: field === 'id' ? searchValue : undefined,
    status: statusFilter || undefined,
    page: page ?? 1,
    limit: 20,
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKey.adminArtists(params),
    queryFn: () => adminApi.getArtists(params).then((r) => r.data),
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  async function handleBatchDelete(ids: string[]) {
    await adminApi.deleteArtistsBatch(ids);
    revalidatePublicPages();
    refetch();
  }

  const artists = data?.data ?? [];
  const pagination = data?.pagination;

  function handlePageChange(next: number) {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleStatusChange(v: string) {
    mergeUpdates(() => {
      setStatusFilter(v || null);
      setPage(1);
    });
  }

  function handleFieldChange(v: SearchField) {
    setSearchInput('');
    setCommittedSearch('');
    mergeUpdates(() => {
      setSearchField(v);
      setPage(1);
    });
  }

  function handleSearchCommit() {
    setCommittedSearch(searchInput);
    mergeUpdates(() => {
      setPage(1);
    });
  }

  const emptyMessage = committedSearch
    ? EMPTY_MESSAGE_WITH_TERM[field](committedSearch)
    : '目前沒有任何藝人';

  return (
    <div className={pageWrapper}>
      <AdminSidebar />

      <main className={mainContent}>
        <div className={topBar}>
          <h1 className={pageTitle}>藝人列表</h1>
          <div className={controlRow}>
            <SearchFieldDropdown
              value={field}
              onChange={handleFieldChange}
              labels={{ name: '名稱（英文／中文／本名）' }}
            />
            <div className={searchWrapper}>
              <MagnifyingGlassIcon className={searchIcon} aria-hidden="true" />
              <input
                type="search"
                className={searchInputStyle}
                placeholder={SEARCH_PLACEHOLDER[field]}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearchCommit()}
                aria-label={`以${field === 'name' ? '名稱' : field}搜尋藝人`}
              />
            </div>
            <StatusDropdown value={statusFilter ?? ''} onChange={handleStatusChange} />
          </div>
        </div>

        <ArtistsTable
          artists={artists}
          isLoading={isLoading}
          isError={isError}
          emptyMessage={emptyMessage}
          debouncedSearch={committedSearch}
          onClearSearch={() => {
            setSearchInput('');
            setCommittedSearch('');
          }}
          onDelete={setDeleteTarget}
          onBatchDelete={handleBatchDelete}
          refetch={refetch}
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      </main>

      {deleteTarget && (
        <DeleteArtistDialog
          artist={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onSuccess={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

// ─── Page export ──────────────────────────────────────────────────────────────

export default function AdminArtistsPage() {
  return (
    <Suspense>
      <QueryStateProvider>
        <AdminArtistsInner />
      </QueryStateProvider>
    </Suspense>
  );
}
