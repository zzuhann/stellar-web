'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';
import { useAuthToken } from '@/hooks/useAuthToken';
import AdminVenueForm from '@/components/admin-new/AdminVenueForm';
import { useCreateVenueMutation } from '@/components/admin-new/hooks/useCreateVenueMutation';
import {
  container,
  backLink,
  pageWrapper,
  pageTitle,
} from '@/components/admin-new/venueFormPageStyles';

// ─── CSS ──────────────────────────────────────────────────────────────────────

// ─── Component ────────────────────────────────────────────────────────────────

export default function VenueNewPage() {
  const { token } = useAuthToken();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const mutation = useCreateVenueMutation({ onError: (msg) => setSubmitError(msg) });

  return (
    <div className={pageWrapper}>
      <div className={container}>
        <Link href="/admin-new/venues" className={backLink}>
          <ChevronLeftIcon aria-hidden="true" />
          返回場地列表
        </Link>
        <h1 className={pageTitle}>新增場地</h1>
        <AdminVenueForm
          mode="create"
          onSubmit={(data) => {
            setSubmitError(null);
            mutation.mutate(data);
          }}
          isSubmitting={mutation.isPending}
          submitError={submitError}
          authToken={token || undefined}
        />
      </div>
    </div>
  );
}
