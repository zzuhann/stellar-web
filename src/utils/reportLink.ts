// Only event/venue detail paths, so a crafted link can't prefill arbitrary text
const REPORTABLE_PATH = /^\/(event|venues)\/[^\s/?#]+$/;

export const buildReportHref = (path: string) => `/contact?report=${encodeURIComponent(path)}`;

export function reportPrefill(report: string | null): string {
  if (!report || !REPORTABLE_PATH.test(report)) return '';
  return `回報資訊錯誤：https://www.stellar-zone.com${report}\n哪裡有誤：`;
}
