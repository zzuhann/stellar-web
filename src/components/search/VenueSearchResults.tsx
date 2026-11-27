'use client';

import Link from 'next/link';
import { ChevronRightIcon } from '@heroicons/react/24/outline';
import { css } from '@/styled-system/css';
import type { Venue } from '@/types';
import { VENUE_SEARCH_LIMIT } from '@/hooks/useVenueSearch';
import VenueCardCoverClient from '../venues/VenueCardCoverClient';
import { getVenueCoverPhoto } from '../venues/venueCover';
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

function getVenueMeta(venue: Venue): string {
  const transit = getVenueHeaderTransit(venue);
  return transit ? `${venue.region}・${formatTransitHeader(transit)}` : venue.region;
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
  onVenueAuxClick: (
    event: React.MouseEvent<HTMLAnchorElement>,
    venue: Venue,
    position: number
  ) => void;
  onViewAllAuxClick: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export default function VenueSearchResults({
  venues,
  total,
  term,
  onVenueClick,
  onViewAllClick,
  onVenueAuxClick,
  onViewAllAuxClick,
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
              onAuxClick={(event) => onVenueAuxClick(event, venue, index + 1)}
            >
              <VenueCardCoverClient
                key={getVenueCoverPhoto(venue) ?? ''}
                src={getVenueCoverPhoto(venue)}
                variant="thumb"
              />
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
          onAuxClick={onViewAllAuxClick}
        >
          查看全部 {total} 個場地
        </Link>
      )}
    </section>
  );
}
