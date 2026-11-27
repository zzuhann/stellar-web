'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronRightIcon, PhotoIcon } from '@heroicons/react/24/outline';
import { css } from '@/styled-system/css';
import type { Venue } from '@/types';
import { VENUE_SEARCH_LIMIT } from '@/hooks/useVenueSearch';
import { formatTransitHeader, getVenueHeaderTransit } from '@/utils/transitStops';

export const sectionHeading = css({
  textStyle: 'bodySmall',
  fontWeight: 'semibold',
  color: 'color.text.secondary',
  margin: '0',
  marginTop: '4',
});

const venueList = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  marginTop: '2',
  marginBottom: '4',
  padding: '0',
  listStyle: 'none',
});

const venueCard = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3',
  minHeight: '44px',
  padding: '3',
  background: 'color.background.primary',
  border: '1px solid',
  borderColor: 'color.border.light',
  borderRadius: 'radius.lg',
  color: 'color.text.primary',
  textDecoration: 'none',
  '&:hover': { background: 'color.background.secondary' },
  '&:focus-visible': { outline: '2px solid', outlineColor: 'color.primary', outlineOffset: '2px' },
});

const cover = css({
  position: 'relative',
  width: '64px',
  height: '64px',
  flexShrink: 0,
  borderRadius: 'radius.lg',
  overflow: 'hidden',
  background: 'gray.100',
  color: 'gray.500',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '& svg': { width: '24px', height: '24px' },
});

const info = css({
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
});

const venueName = css({
  textStyle: 'bodyStrong',
  color: 'color.text.primary',
  overflow: 'hidden',
  display: '-webkit-box',
  lineClamp: 2,
});

const venueMeta = css({
  textStyle: 'bodySmall',
  color: 'color.text.secondary',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

const chevron = css({
  width: '20px',
  height: '20px',
  flexShrink: 0,
  color: 'color.text.secondary',
});

const viewAllLink = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '44px',
  textStyle: 'bodySmall',
  color: 'color.link',
  textDecoration: 'none',
  '&:hover': { color: 'color.linkHover', textDecoration: 'underline' },
  '&:focus-visible': { outline: '2px solid', outlineColor: 'color.primary', outlineOffset: '2px' },
});

// First non-empty photo, same rule as VenueCardContent
const getCoverPhoto = (venue: Venue): string | null =>
  [venue.coverPhoto, ...(venue.otherPhotos ?? [])].find(Boolean) ?? null;

function getVenueMeta(venue: Venue): string {
  const transit = getVenueHeaderTransit(venue);
  return transit ? `${venue.region}・${formatTransitHeader(transit)}` : venue.region;
}

// Remounted per src so a failed image does not stick to the next venue
function VenueCover({ src }: { src: string | null }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={cover} aria-hidden="true">
      {src && !failed ? (
        <Image
          src={src}
          alt=""
          fill
          sizes="64px"
          style={{ objectFit: 'cover' }}
          unoptimized
          onError={() => setFailed(true)}
        />
      ) : (
        <PhotoIcon aria-hidden="true" />
      )}
    </div>
  );
}

interface VenueSearchResultsProps {
  venues: Venue[];
  total: number;
  term: string;
  onVenueClick: (
    event: React.MouseEvent<HTMLAnchorElement>,
    venue: Venue,
    position: number
  ) => void;
  onViewAllClick: (event: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
}

export default function VenueSearchResults({
  venues,
  total,
  term,
  onVenueClick,
  onViewAllClick,
}: VenueSearchResultsProps) {
  const viewAllHref = `/venues?q=${encodeURIComponent(term)}`;

  return (
    <section>
      <h2 className={sectionHeading}>場地</h2>
      <ul className={venueList}>
        {venues.map((venue, index) => (
          <li key={venue.id}>
            <Link
              href={`/venues/${venue.id}`}
              className={venueCard}
              onClick={(event) => onVenueClick(event, venue, index + 1)}
            >
              <VenueCover key={getCoverPhoto(venue) ?? ''} src={getCoverPhoto(venue)} />
              <span className={info}>
                <span
                  className={venueName}
                  style={{ WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}
                >
                  {venue.name}
                </span>
                <span className={venueMeta}>{getVenueMeta(venue)}</span>
              </span>
              <ChevronRightIcon className={chevron} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      {total > VENUE_SEARCH_LIMIT && (
        <Link
          href={viewAllHref}
          className={viewAllLink}
          onClick={(event) => onViewAllClick(event, viewAllHref)}
        >
          查看全部 {total} 個場地
        </Link>
      )}
    </section>
  );
}
