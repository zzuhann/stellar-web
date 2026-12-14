'use client';

import { Suspense } from 'react';
import dynamicImport from 'next/dynamic';
import SubmitPageFallback from '@/components/SubmitPageFallback';
import { pageContainer } from '@/components/pageShellStyles';

const SubmitEventClient = dynamicImport(
  () => import('../../components/submitEvent/SubmitEventClient'),
  {
    ssr: false,
  }
);

export default function SubmitEventPage() {
  return (
    <div className={pageContainer}>
      <Suspense fallback={<SubmitPageFallback />}>
        <SubmitEventClient />
      </Suspense>
    </div>
  );
}
