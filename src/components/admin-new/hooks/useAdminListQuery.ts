import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useQueryState, parseAsInt } from '@/hooks/useQueryState';
import { useQueryStateContext } from '@/hooks/useQueryStateContext';
import type { SearchField } from '@/components/admin-new/SearchFieldDropdown';
import type { Pagination } from '@/types';

export interface AdminListParams {
  search?: string;
  slug?: string;
  id?: string;
  status?: string;
  page: number;
  limit: number;
}

interface UseAdminListQueryOptions<TItem> {
  // Artists and events can search by name, slug or id; venues only search by name
  searchFields: boolean;
  getQueryKey: (params: AdminListParams) => readonly unknown[];
  fetchPage: (params: AdminListParams) => Promise<{ data: TItem[]; pagination: Pagination }>;
}

// Shared by the admin list pages: URL-synced status/page/field, a committed (Enter) search term, and the list query
export function useAdminListQuery<TItem>({
  searchFields,
  getQueryKey,
  fetchPage,
}: UseAdminListQueryOptions<TItem>) {
  const { mergeUpdates } = useQueryStateContext();

  const [searchInput, setSearchInput] = useState('');
  const [committedSearch, setCommittedSearch] = useState('');
  const [searchField, setSearchField] = useQueryState<SearchField>('field', {
    defaultValue: 'name',
  });
  const [statusFilter, setStatusFilter] = useQueryState('status', { defaultValue: '' });
  const [page, setPage] = useQueryState('page', { parse: parseAsInt, defaultValue: 1 });

  const field = searchField ?? 'name';
  const searchValue = committedSearch || undefined;

  const params: AdminListParams = searchFields
    ? {
        search: field === 'name' ? searchValue : undefined,
        slug: field === 'slug' ? searchValue : undefined,
        id: field === 'id' ? searchValue : undefined,
        status: statusFilter || undefined,
        page: page ?? 1,
        limit: 20,
      }
    : {
        search: searchValue,
        status: statusFilter || undefined,
        page: page ?? 1,
        limit: 20,
      };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: getQueryKey(params),
    queryFn: () => fetchPage(params),
    staleTime: 10 * 60 * 1000,
  });

  function clearSearch() {
    setSearchInput('');
    setCommittedSearch('');
  }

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
    clearSearch();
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

  return {
    items: data?.data ?? [],
    pagination: data?.pagination,
    isLoading,
    isError,
    refetch,
    field,
    statusFilter: statusFilter ?? '',
    searchInput,
    setSearchInput,
    committedSearch,
    clearSearch,
    handlePageChange,
    handleStatusChange,
    handleFieldChange,
    handleSearchCommit,
  };
}
