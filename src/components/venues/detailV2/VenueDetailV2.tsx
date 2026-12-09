'use client';

import Image from 'next/image';
import Link from 'next/link';
import { css, cx } from '@/styled-system/css';
import type { VenueDetail, VenueTagDictionary } from '@/types';
import { useAuth } from '@/lib/auth-context';
import {
  trackClickVenueContact,
  trackClickVenueCorrection,
  trackClickRelatedVenue,
  trackViewRelatedVenueStrip,
  trackClickVenueSourceLink,
  trackClickVenueTag,
  type RelatedStrips,
  type RelatedVenuePlacement,
  type VenueTagClickPlacement,
  type VenueContactButtonLocation,
  type VenueCorrectionContactType,
} from '@/lib/analytics/venues';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { buildVenueContact } from '@/utils/venueContact';
import {
  buildVenueFacilityRows,
  buildVenueUsageRows,
  getVisibleVenueTags,
  USAGE_ROW_TAG_SLUG,
} from '@/utils/venueTags';
import type { RelatedVenueCard, RelatedTagStrip } from '@/utils/venueRelated';
import { CAPACITY_RANGE_LABEL } from '../venueCapacity';
import VenueGallery from '../VenueGallery';
import PastEventsStrip from '../PastEventsStrip';
import RelatedVenuesStrip from '../RelatedVenuesStrip';
import VenueUsageSummary from './components/VenueUsageSummary';
import VenueSourceMeta from './components/VenueSourceMeta';
import VenueFacilities from './components/VenueFacilities';
import VenueDescription from './components/VenueDescription';
import VenueLocation from './components/VenueLocation';
import VenueCorrectionNote from './components/VenueCorrectionNote';
import VenueContactCard from './components/VenueContactCard';
import VenueContactBar from './components/VenueContactBar';
import { tag } from './components/styles';
import { regionToSlug } from '@/utils/venues';
import {
  areaAside,
  areaCorrection,
  areaDescription,
  areaEvents,
  areaFacilities,
  areaHeader,
  areaPhotos,
  areaRelated,
  areaUsage,
  detailLayout,
  pageOuter,
  shell,
} from './layout';
import {
  formatTransitHeader,
  formatTransitListItem,
  getVenueHeaderTransit,
} from '@/utils/transitStops';

const header = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3',
  paddingX: '4',
});

const thumb = css({
  position: 'relative',
  flexShrink: 0,
  width: '64px',
  height: '64px',
  borderRadius: 'radius.lg',
  overflow: 'hidden',
  background: 'gray.100',
});

const headerText = css({
  minWidth: 0,
});

const venueName = css({
  margin: 0,
  textStyle: 'h1',
  color: 'color.text.primary',
  overflowWrap: 'anywhere',
  lg: { fontSize: '4xl' },
});

const headerLine = css({
  margin: 0,
  marginTop: '1',
  textStyle: 'bodySmall',
  color: 'color.text.secondary',
  fontVariantNumeric: 'tabular-nums',
  lg: { textStyle: 'body' },
});

const headerLocation = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: '2',
  rowGap: '1',
});

const breadcrumbWrap = css({
  // Breadcrumb has its own 20px gutter; match the 16px content edge without overflowing
  '& > nav': { paddingX: '4' },
});

// No same-region venues: keep a way back to the full list (same button as the old page)
const allVenuesWrap = css({ paddingX: '4' });

const allVenuesLink = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  minHeight: '44px',
  padding: '3',
  borderRadius: 'radius.md',
  border: '1px solid',
  borderColor: 'color.border.light',
  background: 'color.background.secondary',
  color: 'color.text.primary',
  textStyle: 'bodySmall',
  fontWeight: 'medium',
  textDecoration: 'none',
  transition: 'border-color 0.15s ease, color 0.15s ease',
  '&:hover': { borderColor: 'color.primary', color: 'color.primary' },
  '&:focus-visible': {
    outline: '2px solid',
    outlineColor: 'color.primary',
    outlineOffset: '2px',
  },
});

interface VenueDetailV2Props {
  venue: VenueDetail;
  relatedRegionVenues: RelatedVenueCard[];
  relatedTagStrip: RelatedTagStrip | null;
  dictionary: VenueTagDictionary | null;
  // Taipei YYYY-MM-DD from the server so render and hydration agree around midnight
  today: string;
}

export default function VenueDetailV2({
  venue,
  relatedRegionVenues,
  relatedTagStrip,
  dictionary,
  today,
}: VenueDetailV2Props) {
  const { user } = useAuth();
  const userId = user?.uid;

  const visibleTags = getVisibleVenueTags(venue.tags, dictionary, today);
  const usageRows = buildVenueUsageRows(visibleTags, today);
  const facilityRows = buildVenueFacilityRows(
    visibleTags,
    dictionary,
    (venue.transitStops ?? []).map(formatTransitListItem)
  );
  const contact = buildVenueContact(venue);
  const sourceLinks = venue.sourceLinks ?? [];
  const infoUpdatedOn = venue.infoUpdatedOn ?? null;
  const photos = [venue.coverPhoto, ...(venue.otherPhotos ?? [])].filter(Boolean) as string[];

  const region = venue.region?.trim() ?? '';
  const regionSlug = regionToSlug(region);
  const regionListHref = regionSlug ? `/venues?region=${regionSlug}` : '/venues';
  const headerTransit = getVenueHeaderTransit(venue);
  const mrtText = headerTransit ? formatTransitHeader(headerTransit) : null;
  const capacityText = venue.capacityRange
    ? `容納 ${CAPACITY_RANGE_LABEL[venue.capacityRange] ?? venue.capacityRange}`
    : null;

  const trackContact = (buttonLocation: VenueContactButtonLocation) => (contactType: string) =>
    trackClickVenueContact({ userId, venueId: venue.id, contactType, buttonLocation });
  const trackSourceLink = (listPosition: number) =>
    trackClickVenueSourceLink({ userId, venueId: venue.id, listPosition });
  const trackCorrection = (contactType: VenueCorrectionContactType) =>
    trackClickVenueCorrection({ userId, venueId: venue.id, contactType });

  const trackTag = (placement: VenueTagClickPlacement) => (tagSlug: string) => {
    // A drag-select that ends on the row fires click too; that is not interest in the tag
    if (window.getSelection()?.toString()) return;
    trackClickVenueTag({ userId, venueId: venue.id, tagSlug, placement });
  };
  const hasRegionStrip = relatedRegionVenues.length > 0;
  // No strips means no cards to click, so 'tag_only' is never sent in that case.
  const relatedStrips: RelatedStrips = hasRegionStrip
    ? relatedTagStrip
      ? 'both'
      : 'region_only'
    : 'tag_only';
  const trackRelated =
    (placement: RelatedVenuePlacement, tagSlug: string) =>
    (related: RelatedVenueCard, position: number) => {
      trackClickRelatedVenue({
        userId,
        venueId: related.id,
        venueRegion: related.region,
        placement,
        listPosition: position,
        tagSlug,
        relatedStrips,
      });
    };

  const trackRelatedView = (placement: RelatedVenuePlacement, tagSlug: string) => () =>
    trackViewRelatedVenueStrip({ userId, venueId: venue.id, placement, tagSlug, relatedStrips });

  const hasSourceMeta = sourceLinks.length > 0 || Boolean(infoUpdatedOn);

  return (
    <main id="main-content" className={pageOuter}>
      <div className={shell}>
        <div className={detailLayout}>
          <div className={areaHeader}>
            <div className={breadcrumbWrap}>
              <Breadcrumb
                items={[
                  { label: '生咖場地', href: '/venues' },
                  {
                    label: venue.region,
                    href: regionListHref,
                  },
                  { label: venue.name },
                ]}
              />
            </div>
            <header className={header}>
              {venue.coverPhoto && (
                <div className={thumb}>
                  <Image
                    src={venue.coverPhoto}
                    alt=""
                    fill
                    sizes="64px"
                    unoptimized
                    style={{ objectFit: 'cover' }}
                  />
                </div>
              )}
              <div className={headerText}>
                <h1 className={venueName}>{venue.name}</h1>
                {(region || mrtText) && (
                  <p className={cx(headerLine, headerLocation)}>
                    {region && <span className={tag}>{region}</span>}
                    {mrtText && <span>{mrtText}</span>}
                  </p>
                )}
                {capacityText && <p className={headerLine}>{capacityText}</p>}
              </div>
            </header>
          </div>

          {usageRows.length > 0 && (
            <div className={areaUsage}>
              <VenueUsageSummary
                rows={usageRows}
                sourceLinks={sourceLinks}
                infoUpdatedOn={infoUpdatedOn}
                onClickSourceLink={trackSourceLink}
                onClickRow={(key) => trackTag('usage_summary')(USAGE_ROW_TAG_SLUG[key])}
              />
            </div>
          )}

          <div className={areaPhotos}>
            <VenueGallery photos={photos} venueName={venue.name} />
          </div>

          <div className={areaFacilities}>
            <VenueFacilities
              rows={facilityRows}
              equipmentNote={venue.equipmentNote ?? ''}
              onClickTag={trackTag('facilities')}
            />
          </div>

          <div className={areaDescription}>
            <VenueDescription
              description={venue.description}
              meta={
                usageRows.length === 0 && hasSourceMeta ? (
                  <VenueSourceMeta
                    sourceLinks={sourceLinks}
                    infoUpdatedOn={infoUpdatedOn}
                    onClickLink={trackSourceLink}
                  />
                ) : undefined
              }
            />
          </div>

          <div className={areaAside}>
            <VenueContactCard contact={contact} onClickContact={trackContact('side_card')} />
            <VenueLocation venue={venue} />
          </div>

          {venue.events?.length > 0 && (
            <div className={areaEvents}>
              <PastEventsStrip events={venue.events} />
            </div>
          )}

          <div className={areaRelated}>
            {hasRegionStrip ? (
              <RelatedVenuesStrip
                title={`${venue.region}的其他場地`}
                venues={relatedRegionVenues}
                seeAllHref={regionListHref}
                onClickVenue={trackRelated('related_region', '')}
                onView={trackRelatedView('related_region', '')}
              />
            ) : (
              <div className={allVenuesWrap}>
                <Link href="/venues" className={allVenuesLink}>
                  查看全部場地
                </Link>
              </div>
            )}
            {relatedTagStrip && (
              <RelatedVenuesStrip
                title={`其他「${relatedTagStrip.label}」的場地`}
                venues={relatedTagStrip.venues}
                showRegion
                onClickVenue={trackRelated('related_tag', relatedTagStrip.slug)}
                onView={trackRelatedView('related_tag', relatedTagStrip.slug)}
              />
            )}
          </div>

          <div className={areaCorrection}>
            <VenueCorrectionNote venueId={venue.id} onClickLink={trackCorrection} />
          </div>
        </div>
      </div>

      {contact && <VenueContactBar contact={contact} onClickContact={trackContact('sticky_bar')} />}
    </main>
  );
}
