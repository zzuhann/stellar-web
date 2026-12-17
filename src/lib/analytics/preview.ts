import { sendGAEvent } from '@next/third-parties/google';

// 主辦草稿確認與認領（開發規格〈GA4〉）。登入中的管理員不送：呼叫端用 isAdmin 擋。
const PREVIEW_EVENT_PAGE = '/event/[id]/preview';

export type PreviewLinkState = 'valid' | 'invalid' | 'published';
export type PreviewPublishTrigger = 'countdown' | 'skip';

type PreviewEventPayload = Record<string, string | number>;

function trackPreviewEvent(isAdmin: boolean, eventName: string, payload: PreviewEventPayload) {
  if (isAdmin) return;
  sendGAEvent('event', eventName, { event_page: PREVIEW_EVENT_PAGE, ...payload });
}

export function trackPreviewView(isAdmin: boolean, eventId: string, linkState: PreviewLinkState) {
  trackPreviewEvent(isAdmin, 'preview_view', { event_id: eventId, link_state: linkState });
}

export function trackClaimStart(isAdmin: boolean, eventId: string) {
  trackPreviewEvent(isAdmin, 'claim_start', { event_id: eventId });
}

export function trackClaimComplete(isAdmin: boolean, eventId: string) {
  trackPreviewEvent(isAdmin, 'claim_complete', { event_id: eventId });
}

export function trackPreviewPublishStart(isAdmin: boolean, eventId: string) {
  trackPreviewEvent(isAdmin, 'preview_publish_start', { event_id: eventId });
}

export function trackPreviewPublishCancel(isAdmin: boolean, eventId: string, secondsLeft: number) {
  trackPreviewEvent(isAdmin, 'preview_publish_cancel', {
    event_id: eventId,
    seconds_left: secondsLeft,
  });
}

export function trackPreviewPublish(
  isAdmin: boolean,
  eventId: string,
  trigger: PreviewPublishTrigger
) {
  trackPreviewEvent(isAdmin, 'preview_publish', { event_id: eventId, trigger });
}
