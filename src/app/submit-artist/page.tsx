'use client';

import { Suspense } from 'react';
import dynamicImport from 'next/dynamic';
import SubmitPageFallback from '@/components/SubmitPageFallback';
import { pageContainer } from '@/components/pageShellStyles';

const SubmitArtistClient = dynamicImport(() => import('./SubmitArtistClient'), {
  ssr: false,
});

export default function SubmitArtistPage() {
  return (
    <div className={pageContainer}>
      <Suspense fallback={<SubmitPageFallback hideSpinnerFromAT />}>
        <SubmitArtistClient />
      </Suspense>
    </div>
  );
}
