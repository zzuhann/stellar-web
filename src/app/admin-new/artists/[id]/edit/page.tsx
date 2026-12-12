'use client';

import { useParams } from 'next/navigation';
import { adminApi } from '@/lib/api';
import AdminEditShell from '@/components/admin-new/AdminEditShell';
import ArtistSubmissionForm from '@/components/forms/ArtistSubmissionForm';

export default function AdminArtistEditPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <AdminEditShell
      id={id}
      editQueryKeyPrefix="admin-artist-edit"
      listQueryKey="admin-artists"
      listPath="/admin-new/artists"
      notFoundText="找不到此藝人"
      fetchItem={() => adminApi.getArtists({ id }).then((r) => r.data.data[0] ?? null)}
      editQueryCleanup="remove"
      renderForm={(artist, backToList) => (
        <ArtistSubmissionForm
          mode="edit"
          existingArtist={artist}
          canEditGroupNames
          onSuccess={backToList}
          onCancel={backToList}
        />
      )}
    />
  );
}
