import { sendGAEvent } from '@next/third-parties/google';

// Read by the ga-guard script in app/layout.tsx so admin hits are tagged before the first page_view
export const GA_ADMIN_FLAG_KEY = 'stellar_ga_admin';

// Tags admin traffic (GA user-scoped dimension is_admin) instead of dropping it; the flag stays after sign-out on purpose
export function markAdminTraffic() {
  try {
    localStorage.setItem(GA_ADMIN_FLAG_KEY, '1');
  } catch {
    // storage blocked: this page load is still tagged below
  }
  sendGAEvent('set', 'user_properties', { is_admin: 'true' });
}

// A non-admin signed in on a flagged browser (shared device, demoted admin): stop tagging it
export function unmarkAdminTraffic() {
  try {
    if (localStorage.getItem(GA_ADMIN_FLAG_KEY) !== '1') return;
    localStorage.removeItem(GA_ADMIN_FLAG_KEY);
  } catch {
    return;
  }
  sendGAEvent('set', 'user_properties', { is_admin: 'false' });
}
