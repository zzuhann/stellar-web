import { formatDateForAPI } from './weekHelpers';

export function formatAdminDate(
  ts: { _seconds: number } | string | undefined,
  { withTime = true }: { withTime?: boolean } = {}
): string {
  if (!ts) return '—';
  const date = typeof ts === 'string' ? new Date(ts) : new Date(ts._seconds * 1000);
  if (!withTime) return formatDateForAPI(date);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${formatDateForAPI(date)} ${hh}:${mm}`;
}
