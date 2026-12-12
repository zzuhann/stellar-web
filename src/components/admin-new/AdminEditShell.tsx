'use client';

import type { ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { css } from '@/styled-system/css';
import AdminSidebar from '@/components/admin-new/AdminSidebar';
import Loading from '@/components/Loading';
import { pageWrapper } from './listPageStyles';

const mainContent = css({
  flex: 1,
  minWidth: 0,
  paddingX: '4',
  paddingY: '6',
  md: { paddingX: '6' },
});

const notFoundBox = css({
  paddingY: '20',
  textAlign: 'center',
  textStyle: 'bodySmall',
  color: 'color.text.secondary',
});

interface AdminEditShellProps<T> {
  id: string;
  editQueryKeyPrefix: string;
  listQueryKey: string;
  listPath: string;
  notFoundText: string;
  fetchItem: () => Promise<T | null>;
  // Remove (not invalidate) keeps a quick re-edit from seeding the form with stale data
  // (artist group names get written back); invalidate keeps old data while refetching
  editQueryCleanup: 'invalidate' | 'remove';
  renderForm: (item: T, backToList: () => void) => ReactNode;
}

export default function AdminEditShell<T>({
  id,
  editQueryKeyPrefix,
  listQueryKey,
  listPath,
  notFoundText,
  fetchItem,
  editQueryCleanup,
  renderForm,
}: AdminEditShellProps<T>) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: [editQueryKeyPrefix, id],
    queryFn: fetchItem,
    staleTime: 10 * 60 * 1000,
  });

  // Admin list/edit caches are 10 min stale and not covered by the shared mutations' invalidation
  const backToList = () => {
    queryClient.invalidateQueries({ queryKey: [listQueryKey] });
    if (editQueryCleanup === 'remove') {
      queryClient.removeQueries({ queryKey: [editQueryKeyPrefix, id] });
    } else {
      queryClient.invalidateQueries({ queryKey: [editQueryKeyPrefix, id] });
    }
    router.push(listPath);
  };

  return (
    <div className={pageWrapper}>
      <AdminSidebar />
      <main className={mainContent}>
        {isLoading && <Loading description="載入中..." />}
        {!isLoading && !data && <div className={notFoundBox}>{notFoundText}</div>}
        {!isLoading && data && renderForm(data, backToList)}
      </main>
    </div>
  );
}
