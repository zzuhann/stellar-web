import { cache } from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import { Metadata } from 'next';
import { eventsApi } from '@/lib/api';
import EventDetail from '@/components/EventDetail';
import type { CoffeeEvent, FirebaseTimestamp } from '@/types';
import { parseSocialMediaHandles } from '@/utils/socialMedia';

export const revalidate = 7200; // ISR: 2 hours

// Empty array: no paths pre-rendered at build time, but this marks the segment
// as SSG-eligible so on-demand visits get cached (runtime ISR) instead of the
// route falling back to fully dynamic/SSR rendering.
export async function generateStaticParams() {
  return [];
}

interface PageProps {
  params: Promise<{
    eventId: string;
  }>;
}

// Request-scoped memoization: generateMetadata and page body both need this
// data, so cache() ensures the axios call only fires once per request.
const getEvent = cache((eventId: string) => eventsApi.getById(eventId));

function tsToIso(ts: FirebaseTimestamp): string {
  return new Date(ts._seconds * 1000).toISOString();
}

function buildEventDescription(event: CoffeeEvent): string {
  if (event.description?.trim()) return event.description.trim();

  const artistNames = event.artists.map((a) => a.name).join('、');
  const startDate = new Date(event.datetime.start._seconds * 1000).toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  return `${artistNames} 生日應援活動，於 ${startDate} 在 ${event.location.name}（${event.location.address}）舉辦。`;
}

// The event's organizer is the fan host, not STELLAR; IG first, Threads as fallback
function buildOrganizers(event: CoffeeEvent) {
  const { instagram, threads } = event.socialMedia;
  if (instagram) {
    return parseSocialMediaHandles(instagram).map((h) => ({
      '@type': 'Organization',
      name: `@${h}`,
      url: `https://www.instagram.com/${h}`,
    }));
  }
  if (threads) {
    return parseSocialMediaHandles(threads).map((h) => ({
      '@type': 'Organization',
      name: `@${h}`,
      url: `https://www.threads.com/@${h}`,
    }));
  }
  return [];
}

function buildEventJsonLd(event: CoffeeEvent) {
  const organizers = buildOrganizers(event);
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: buildEventDescription(event),
    startDate: tsToIso(event.datetime.start),
    // untilGone has no announced end; datetime.end is only the takedown date
    ...(!event.untilGone && { endDate: tsToIso(event.datetime.end) }),
    location: {
      '@type': 'Place',
      name: event.location.name,
      address: {
        '@type': 'PostalAddress',
        streetAddress: event.location.address,
        addressCountry: 'TW',
      },
    },
    eventStatus: 'https://schema.org/EventScheduled',
    ...(event.mainImage && {
      image: [
        {
          '@type': 'ImageObject',
          url: event.mainImage,
          ...(organizers.length > 0 && {
            creator: organizers,
            creditText: organizers.map((o) => o.name).join('、'),
          }),
        },
      ],
    }),
    performer: event.artists.map((a) => ({
      '@type': 'PerformingGroup',
      name: a.name,
    })),
    url: `https://www.stellar-zone.com/event/${event.slug ?? event.id}`,
    ...(organizers.length > 0 && { organizer: organizers }),
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { eventId } = await params;
  try {
    const event = await getEvent(eventId);
    const eventTitle = event?.title;
    const artistName = event?.artists?.[0]?.name;
    const title = artistName ? `${eventTitle} | ${artistName} 生咖、生日應援活動` : eventTitle;
    const description = event ? buildEventDescription(event) : undefined;
    return {
      title,
      description,
      alternates: {
        canonical: `https://www.stellar-zone.com/event/${event?.slug ?? eventId}`,
      },
      openGraph: {
        title,
        description,
        images: event?.mainImage ? [event.mainImage] : [],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: event?.mainImage ? [event.mainImage] : [],
      },
    };
  } catch {
    return {
      title: '生日應援詳情',
      description: '在 STELLAR 查看台灣各地的生咖（生日應援）活動資訊。',
    };
  }
}

export default async function EventDetailPage({ params }: PageProps) {
  const { eventId } = await params;

  if (!eventId || eventId.trim() === '') {
    notFound();
  }

  const event = await getEvent(eventId).catch((err) => {
    if (err?.response?.status === 404) return null;
    throw err;
  });
  if (!event) notFound();

  if (event?.slug && eventId !== event.slug) {
    permanentRedirect(`/event/${event.slug}`);
  }

  return (
    <>
      {event && (
        <script
          type="application/ld+json"
          // Escape '<' so user-submitted text can't close the script tag
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildEventJsonLd(event)).replace(/</g, '\\u003c'),
          }}
        />
      )}
      <EventDetail event={event} />
    </>
  );
}
