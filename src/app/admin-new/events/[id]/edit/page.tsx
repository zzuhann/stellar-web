'use client';

import { useParams } from 'next/navigation';
import { adminApi } from '@/lib/api';
import AdminEditShell from '@/components/admin-new/AdminEditShell';
import EventSubmissionForm from '@/components/submitEvent/EventSubmissionForm';

export default function AdminEventEditPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <AdminEditShell
      id={id}
      editQueryKeyPrefix="admin-event-edit"
      listQueryKey="admin-events"
      listPath="/admin-new/events"
      notFoundText="找不到此活動"
      fetchItem={() => adminApi.getEvents({ id }).then((r) => r.data.data[0] ?? null)}
      // Also runs again after a rejected event's resubmit finishes, so the list shows its new status
      editQueryCleanup="invalidate"
      renderForm={(event, backToList) => (
        <EventSubmissionForm
          mode="edit"
          existingEvent={event}
          onSuccess={backToList}
          onCancel={backToList}
        />
      )}
    />
  );
}
