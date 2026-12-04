// Single-segment event/venue paths, at most 200 chars; no dot-segment, backslash or %-escape tricks
const REPORTABLE_PATH = /^\/(event|venues)\/[^\s/?#\\%.][^\s/?#\\%]{0,199}$/;

export const buildReportHref = (path: string) => `/contact?report=${encodeURIComponent(path)}`;

export function reportPrefill(report: string | null): string {
  if (!report || !REPORTABLE_PATH.test(report)) return '';
  return `回報資訊錯誤：https://www.stellar-zone.com${report}\n哪裡有誤：`;
}
