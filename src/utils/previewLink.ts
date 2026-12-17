import type { CoffeeEvent, FirebaseTimestamp } from '@/types';
import { firebaseTimestampToDate } from '@/utils';

export type DmPlatform = 'instagram' | 'threads';

export const DM_PLATFORM_LABELS: Record<DmPlatform, string> = {
  instagram: 'Instagram',
  threads: 'Threads',
};

// Front-end page path (singular /event, matching the public event page); the API is /api/events
export function buildPreviewPath(eventId: string, previewKey: string): string {
  return `/event/${encodeURIComponent(eventId)}/preview?k=${encodeURIComponent(previewKey)}`;
}

// The link an admin pastes into a DM: utm_source tells IG from Threads in GA4, utm_medium is always dm
export function buildPreviewDmUrl(
  origin: string,
  eventId: string,
  previewKey: string,
  platform: DmPlatform
): string {
  const url = new URL(buildPreviewPath(eventId, previewKey), origin);
  url.searchParams.set('utm_source', platform);
  url.searchParams.set('utm_medium', 'dm');
  return url.toString();
}

// Import-tab label from existing fields only (no new status): import + pending, then who owns it
export type ImportReviewState = 'awaiting_host' | 'host_claimed';

export const IMPORT_REVIEW_STATE_LABELS: Record<ImportReviewState, string> = {
  awaiting_host: '等主辦回覆',
  host_claimed: '主辦已接手',
};

export function getImportReviewState(
  event: Pick<CoffeeEvent, 'source' | 'status' | 'createdByRole'>
): ImportReviewState | null {
  if (event.source !== 'import' || event.status !== 'pending') return null;
  if (event.createdByRole === 'admin') return 'awaiting_host';
  if (event.createdByRole === 'user') return 'host_claimed';
  return null;
}

const TAIPEI_DATE_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Taipei',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

// Whole Taipei calendar days between two instants (positive = date is after now)
function taipeiDayDiff(date: Date, now: Date): number {
  const toUtcMidnight = (d: Date) => {
    const [y, m, day] = TAIPEI_DATE_FORMATTER.format(d).split('-').map(Number);
    return Date.UTC(y, m - 1, day);
  };
  return Math.round((toUtcMidnight(date) - toUtcMidnight(now)) / 86_400_000);
}

// 「11/20（2 天前）」「11/28（6 天後）」「12/12（今天）」, by Taipei calendar day
export function formatDateWithRelative(
  value: FirebaseTimestamp | string,
  now: Date = new Date()
): string {
  const date = typeof value === 'string' ? new Date(value) : firebaseTimestampToDate(value);
  if (Number.isNaN(date.getTime())) return '—';
  const [, month, day] = TAIPEI_DATE_FORMATTER.format(date).split('-').map(Number);
  const diff = taipeiDayDiff(date, now);
  const relative = diff === 0 ? '今天' : diff > 0 ? `${diff} 天後` : `${-diff} 天前`;
  return `${month}/${day}（${relative}）`;
}
