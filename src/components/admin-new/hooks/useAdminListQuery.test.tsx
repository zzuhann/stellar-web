import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryStateProvider } from '@/hooks/useQueryStateContext';
import { useAdminListQuery } from './useAdminListQuery';

let entries: [string, string][] = [];
vi.mock('next/navigation', () => {
  const stable = { current: null as unknown };
  return {
    useSearchParams: () => {
      if (!stable.current) {
        stable.current = {
          forEach: (cb: (v: string, k: string) => void) => entries.forEach(([k, v]) => cb(v, k)),
        };
      }
      return stable.current;
    },
    usePathname: () => '/admin-new/artists',
  };
});

const fetchPage = vi.fn();
const getQueryKey = (p: unknown) => ['list', p];

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={client}>
      <QueryStateProvider>{children}</QueryStateProvider>
    </QueryClientProvider>
  );
}

const render = (searchFields: boolean) =>
  renderHook(() => useAdminListQuery({ searchFields, getQueryKey, fetchPage }), { wrapper });

describe('useAdminListQuery', () => {
  beforeEach(() => {
    entries = [];
    fetchPage.mockReset();
    fetchPage.mockResolvedValue({ data: [], pagination: undefined });
    vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});
  });

  it('only searches after the term is committed (Enter)', async () => {
    const { result } = render(true);
    await waitFor(() => expect(fetchPage).toHaveBeenCalledTimes(1));

    act(() => result.current.setSearchInput('iu'));
    expect(fetchPage).toHaveBeenCalledTimes(1);

    act(() => result.current.handleSearchCommit());
    await waitFor(() =>
      expect(fetchPage).toHaveBeenLastCalledWith(expect.objectContaining({ search: 'iu' }))
    );
  });

  it('searches by slug when the field is slug, and clears the term on field change', async () => {
    const { result } = render(true);
    act(() => result.current.setSearchInput('iu'));
    act(() => result.current.handleSearchCommit());
    act(() => result.current.handleFieldChange('slug'));

    expect(result.current.searchInput).toBe('');
    expect(result.current.committedSearch).toBe('');

    act(() => result.current.setSearchInput('iu-slug'));
    act(() => result.current.handleSearchCommit());
    await waitFor(() =>
      expect(fetchPage).toHaveBeenLastCalledWith(
        expect.objectContaining({ slug: 'iu-slug', search: undefined })
      )
    );
  });

  it('resets to page 1 when the status changes', async () => {
    entries = [['page', '3']];
    const { result } = render(true);
    await waitFor(() =>
      expect(fetchPage).toHaveBeenLastCalledWith(expect.objectContaining({ page: 3 }))
    );

    act(() => result.current.handleStatusChange('pending'));
    await waitFor(() =>
      expect(fetchPage).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: 'pending', page: 1 })
      )
    );
  });

  it('venues (no search fields) send no slug or id keys', async () => {
    const { result } = render(false);
    await waitFor(() => expect(fetchPage).toHaveBeenCalled());
    const params = fetchPage.mock.calls[0][0];
    expect(params).not.toHaveProperty('slug');
    expect(params).not.toHaveProperty('id');

    act(() => result.current.setSearchInput('cafe'));
    act(() => result.current.handleSearchCommit());
    await waitFor(() =>
      expect(fetchPage).toHaveBeenLastCalledWith({
        search: 'cafe',
        status: undefined,
        page: 1,
        limit: 20,
      })
    );
  });
});
