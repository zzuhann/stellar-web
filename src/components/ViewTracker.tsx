'use client';

import { useEffect } from 'react';
import { eventsApi, venueApi } from '@/lib/api';

interface ViewTrackerProps {
  kind: 'event' | 'venue';
  id: string;
}

export default function ViewTracker({ kind, id }: ViewTrackerProps) {
  useEffect(() => {
    const key = `viewed_${kind}_${id}`;
    if (sessionStorage.getItem(key)) return;

    (kind === 'event' ? eventsApi.recordView(id) : venueApi.recordView(id)).catch(() => {});
    sessionStorage.setItem(key, '1');
  }, [kind, id]);

  return null;
}
