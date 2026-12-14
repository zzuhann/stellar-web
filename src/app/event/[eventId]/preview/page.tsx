import type { Metadata } from 'next';
import EventPreviewClient from '@/components/EventPreview';

// The key in ?k= is per-request: never cache or prerender this page
export const dynamic = 'force-dynamic';

// Host preview of a not-yet-public event: must never be indexed (not in sitemap either)
export const metadata: Metadata = {
  title: '活動預覽',
  robots: { index: false, follow: false, nocache: true },
};

interface PageProps {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ k?: string | string[] }>;
}

// Data is fetched in the browser so the API's per-IP rate limit counts each visitor,
// not the Vercel server
export default async function EventPreviewPage({ params, searchParams }: PageProps) {
  const { eventId } = await params;
  const { k } = await searchParams;
  const previewKey = typeof k === 'string' ? k : '';

  return (
    <EventPreviewClient
      key={`${eventId}:${previewKey}`}
      eventId={eventId}
      previewKey={previewKey}
    />
  );
}
