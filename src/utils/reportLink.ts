// Single-segment event/venue paths, at most 200 chars; no control chars, dot-segment, backslash or %-escape tricks
const REPORTABLE_PATH = /^\/(event|venues)\/[^\s\p{Cc}/?#\\%.][^\s\p{Cc}/?#\\%]{0,199}$/u;

export const buildReportHref = (path: string) => `/contact?report=${encodeURIComponent(path)}`;

export function reportPrefill(report: string | null): string {
  if (!report || !REPORTABLE_PATH.test(report)) return '';
  return `回報資訊錯誤：https://www.stellar-zone.com${report}\n哪裡有誤：`;
}
