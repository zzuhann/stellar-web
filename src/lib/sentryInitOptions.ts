import { redactSentryBreadcrumb, redactSentryEvent } from '@/lib/sentryRedaction';

// Shared by the client and server Sentry.init calls; see sentryRedaction.ts for why events are redacted
export const sharedSentryInitOptions = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  enabled: process.env.NODE_ENV === 'production',
  tracesSampleRate: 0.1,
  enableLogs: true,
  beforeBreadcrumb: redactSentryBreadcrumb,
  beforeSend: redactSentryEvent,
  beforeSendTransaction: redactSentryEvent,
};
