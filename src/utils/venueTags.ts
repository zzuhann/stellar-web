import type { VenueSpaceOption, VenueTag, VenueTagDictionary, VenueTagGroupKey } from '@/types';

// Date helpers are string-only: new Date('YYYY-MM-DD') parses as UTC and shifts a day elsewhere.
const parseYmd = (ymd: string) => {
  const [year, month, day] = ymd.split('-').map(Number);
  return { year, month, day };
};

// '2026-01-05' → '2026/1/5'
export const formatTagDate = (ymd: string): string => {
  const { year, month, day } = parseYmd(ymd);
  return `${year}/${month}/${day}`;
};

// Drops the year when it matches today's Taipei year: '2026-12-31' → '12/31'
export const formatConditionUntil = (ymd: string, today: string): string => {
  const { year, month, day } = parseYmd(ymd);
  return year === parseYmd(today).year ? `${month}/${day}` : `${year}/${month}/${day}`;
};

// until is inclusive; YYYY-MM-DD strings compare correctly as plain strings
export const isVenueTagActiveOn = (tag: VenueTag, today: string): boolean =>
  !tag.until || tag.until >= today;

declare const visibleVenueTagBrand: unique symbol;

// Only getVisibleVenueTags produces this, so builders cannot be fed raw venue.tags
export type VisibleVenueTag = VenueTag & { readonly [visibleVenueTagBrand]: true };

export const getVisibleVenueTags = (
  tags: VenueTag[] | undefined,
  dictionary: VenueTagDictionary | null,
  today: string
): VisibleVenueTag[] => {
  if (!dictionary || !tags) return [];
  const known = new Set(dictionary.tags.map((d) => d.slug));
  return tags.filter(
    (tag) => known.has(tag.slug) && isVenueTagActiveOn(tag, today)
  ) as VisibleVenueTag[];
};

export interface VenueCardTagItem {
  slug: string;
  label: string;
  // Store-type cell only: the space slugs merged into this one cell, in display order
  slugs?: string[];
}

// Display order of the store-type cell; differs from the dictionary order on purpose
const STORE_TYPE_ORDER: readonly string[] = [
  'cafe',
  'bar',
  'exhibition_space',
  'multi_space',
  'takeaway_shop',
] satisfies readonly VenueSpaceOption[];
const STORE_TYPE_CELL_SLUG = 'store_type';

// Card shows at most 3 cells: an optional store-type cell first, then ordinary tags by cardRank.
// A cafe-only venue (or none) gets no store-type cell, so the card stays as before
export const pickCardTags = (
  tags: readonly VisibleVenueTag[],
  dictionary: VenueTagDictionary
): VenueCardTagItem[] => {
  const labelBySlug = new Map(dictionary.tags.map((d) => [d.slug, d.label]));
  const owned = new Set(tags.map((tag) => tag.slug));
  const storeSlugs = STORE_TYPE_ORDER.filter((slug) => owned.has(slug));
  const hasStoreCell = storeSlugs.some((slug) => slug !== 'cafe');

  const rankBySlug = new Map<string, number>();
  for (const d of dictionary.tags) if (d.cardRank !== undefined) rankBySlug.set(d.slug, d.cardRank);
  const rank = (tag: VisibleVenueTag) => rankBySlug.get(tag.slug) ?? Infinity;
  const ordinary = tags
    // Space types live in the store-type cell only, never as ordinary card tags
    .filter((tag) => rankBySlug.has(tag.slug) && !STORE_TYPE_ORDER.includes(tag.slug))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, hasStoreCell ? 2 : 3)
    .map((tag) => ({ slug: tag.slug, label: labelBySlug.get(tag.slug) ?? tag.slug }));

  if (!hasStoreCell) return ordinary;
  const storeCell: VenueCardTagItem = {
    slug: STORE_TYPE_CELL_SLUG,
    label: storeSlugs.map((slug) => labelBySlug.get(slug) ?? slug).join('・'),
    slugs: storeSlugs,
  };
  return [storeCell, ...ordinary];
};

// What the card shows: expired tags out; deadlines stay on the detail page (an active tag is true today)
export const getVenueCardTags = (
  tags: VenueTag[] | undefined,
  dictionary: VenueTagDictionary | null,
  today: string
): VenueCardTagItem[] => {
  if (!dictionary) return [];
  return pickCardTags(getVisibleVenueTags(tags, dictionary, today), dictionary);
};

export const CARD_TAGS_DICT_ERROR = 'dict_error';

// GA card_tags: shown slugs in order (the store-type cell expands to its slugs); '' = none; 'dict_error' keeps a failed dictionary apart from "no tags"
export const toCardTagsParam = (
  items: readonly VenueCardTagItem[],
  dictionary: VenueTagDictionary | null
): string =>
  dictionary ? items.flatMap((item) => item.slugs ?? [item.slug]).join(',') : CARD_TAGS_DICT_ERROR;

const indexBySlug = (tags: readonly VisibleVenueTag[]) =>
  new Map(tags.map((tag) => [tag.slug, tag]));

export const NO_DECORATE_CONDITION_TEXT = '佈置條件可詢問店家';

// today only decides whether the date shows its year; expiry is already filtered
export const buildVenueConditionText = (
  tags: readonly VisibleVenueTag[],
  today: string
): string | null => {
  const bySlug = indexBySlug(tags);
  const free = bySlug.get('free_venue');
  const parts: string[] = [];

  if (free && bySlug.has('venue_fee')) {
    const freeText = free.until
      ? `免場地費（至 ${formatConditionUntil(free.until, today)}）`
      : free.limited
        ? '限期免場地費'
        : '免場地費';
    parts.push(`依方案${freeText}或需場地費`);
  } else if (free) {
    parts.push(
      free.until
        ? `${formatTagDate(free.until)} 前免場地費`
        : free.limited
          ? '限期免場地費'
          : '免場地費'
    );
  } else if (bySlug.has('venue_fee')) {
    parts.push('需場地費');
  }

  const rest: [string, string][] = [
    ['needs_guarantee', '需達保底'],
    ['deposit', '需押金（活動後退還）'],
    ['no_min_guarantee', '沒有杯數門檻'],
    ['early_setup', '可提前佈展'],
    ['display_fixtures', '有佈置設備'],
  ];
  for (const [slug, text] of rest) if (bySlug.has(slug)) parts.push(text);

  return parts.length > 0 ? parts.join('・') : null;
};

export type VenueUsageRowKey = 'distribution' | 'decorate' | 'privateBooking';

// click_venue_tag slug per usage row (the distribution row still reports goods_distribution when it also mentions parcel receiving)
export const USAGE_ROW_TAG_SLUG: Record<VenueUsageRowKey, string> = {
  distribution: 'goods_distribution',
  decorate: 'can_decorate',
  privateBooking: 'private_booking',
};

export interface VenueUsageRow {
  key: VenueUsageRowKey;
  title: string;
  description: string | null;
}

export const buildVenueUsageRows = (
  tags: readonly VisibleVenueTag[],
  today: string
): VenueUsageRow[] => {
  const bySlug = indexBySlug(tags);
  const rows: VenueUsageRow[] = [];

  if (bySlug.has('goods_distribution')) {
    rows.push({
      key: 'distribution',
      title: '發放應援物',
      description: bySlug.has('parcel_receiving')
        ? '店家可以代發，也可以代收應援物'
        : '店家可以代發',
    });
  }
  if (bySlug.has('can_decorate')) {
    const condition = buildVenueConditionText(tags, today);
    const hasCafeOrBar = bySlug.has('cafe') || bySlug.has('bar');
    const title = !hasCafeOrBar
      ? '辦生日應援'
      : bySlug.has('exhibition_space')
        ? '辦生咖、展覽'
        : '辦生咖';
    rows.push({
      key: 'decorate',
      title,
      description: condition ?? NO_DECORATE_CONDITION_TEXT,
    });
  }
  if (bySlug.has('private_booking')) {
    rows.push({ key: 'privateBooking', title: '包場', description: null });
  }
  return rows;
};

export interface VenueFacilityRow {
  key: VenueTagGroupKey;
  label: string;
  tags: { slug: string; label: string }[];
  // Transit row only: the store's own stops replace the near_* tags (design-frontend §B item 5)
  lines?: string[];
}

// Price group shows only free_venue; the other price tags stay in the condition text
const FACILITY_GROUPS: VenueTagGroupKey[] = ['price', 'service', 'transport', 'space', 'equipment'];
// Already shown as usage rows (or only drive them), so they stay out of this section
const USAGE_ONLY_SLUGS = new Set(['goods_distribution', 'private_booking', 'can_decorate']);

// The transit list does not depend on the dictionary, so it keeps a fixed fallback label
const TRANSPORT_FALLBACK_LABEL = '交通';

export const buildVenueFacilityRows = (
  tags: readonly VisibleVenueTag[],
  dictionary: VenueTagDictionary | null,
  transitLines: string[] = []
): VenueFacilityRow[] => {
  const owned = new Set(tags.map((tag) => tag.slug));
  const hideParcel = owned.has('goods_distribution');

  return FACILITY_GROUPS.map((key): VenueFacilityRow => {
    const label = dictionary?.groups.find((g) => g.key === key)?.label;
    if (key === 'transport' && transitLines.length > 0) {
      return { key, label: label ?? TRANSPORT_FALLBACK_LABEL, tags: [], lines: transitLines };
    }
    return {
      key,
      label: label ?? key,
      tags: (dictionary?.tags ?? [])
        .filter((d) => d.group === key && owned.has(d.slug))
        .filter((d) => !USAGE_ONLY_SLUGS.has(d.slug))
        .filter((d) => key !== 'price' || d.slug === 'free_venue')
        .filter((d) => !(hideParcel && d.slug === 'parcel_receiving'))
        .sort((a, b) => a.order - b.order)
        .map((d) => ({ slug: d.slug, label: d.label })),
    };
  }).filter((row) => row.tags.length > 0 || (row.lines?.length ?? 0) > 0);
};
