export function formatAdminDate(
  ts: { _seconds: number } | string | undefined,
  { withTime = true }: { withTime?: boolean } = {}
): string {
  if (!ts) return '—';
  const date =
    typeof ts === 'string' ? new Date(ts) : new Date((ts as { _seconds: number })._seconds * 1000);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  if (!withTime) return `${y}-${m}-${d}`;
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

// Events and artists share the review flow; 'exists' only appears on artists
export const REVIEW_STATUS_LABEL: Record<string, string> = {
  pending: '待審核',
  approved: '已通過',
  rejected: '已拒絕',
  exists: '已存在',
};
