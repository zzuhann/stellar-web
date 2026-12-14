'use client';

import { Suspense, type ReactNode } from 'react';
import { QueryStateProvider } from '@/hooks/useQueryStateContext';
import AdminSidebar from './AdminSidebar';
import { pageWrapper, mainContent, topBar, controlRow } from './listPageStyles';

// Page-level wrapper: the inner page reads URL state, so it needs Suspense + the provider
export function AdminListProviders({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <QueryStateProvider>{children}</QueryStateProvider>
    </Suspense>
  );
}

interface AdminListLayoutProps {
  heading: ReactNode;
  controls: ReactNode;
  children: ReactNode;
  // Rendered after <main>, e.g. confirm dialogs
  dialogs?: ReactNode;
}

export default function AdminListLayout({
  heading,
  controls,
  children,
  dialogs,
}: AdminListLayoutProps) {
  return (
    <div className={pageWrapper}>
      <AdminSidebar />

      <main className={mainContent}>
        <div className={topBar}>
          {heading}
          <div className={controlRow}>{controls}</div>
        </div>

        {children}
      </main>

      {dialogs}
    </div>
  );
}
