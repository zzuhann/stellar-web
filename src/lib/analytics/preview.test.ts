import { sendGAEvent } from '@next/third-parties/google';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  trackClaimComplete,
  trackClaimStart,
  trackPreviewPublish,
  trackPreviewPublishCancel,
  trackPreviewPublishStart,
  trackPreviewView,
} from './preview';

vi.mock('@next/third-parties/google', () => ({ sendGAEvent: vi.fn() }));

const page = { event_page: '/event/[id]/preview' };

describe('preview GA4 events', () => {
  afterEach(() => vi.clearAllMocks());

  it('六個事件的名稱與參數照規格〈GA4〉', () => {
    trackPreviewView(false, 'e1', 'valid');
    trackClaimStart(false, 'e1');
    trackPreviewPublishStart(false, 'e1');
    trackPreviewPublishCancel(false, 'e1', 3);
    trackPreviewPublish(false, 'e1', 'skip');
    trackClaimComplete(false, 'e1');

    expect(vi.mocked(sendGAEvent).mock.calls).toEqual([
      ['event', 'preview_view', { ...page, event_id: 'e1', link_state: 'valid' }],
      ['event', 'claim_start', { ...page, event_id: 'e1' }],
      ['event', 'preview_publish_start', { ...page, event_id: 'e1' }],
      ['event', 'preview_publish_cancel', { ...page, event_id: 'e1', seconds_left: 3 }],
      ['event', 'preview_publish', { ...page, event_id: 'e1', trigger: 'skip' }],
      ['event', 'claim_complete', { ...page, event_id: 'e1' }],
    ]);
  });

  it('登入中的管理員不送任何事件', () => {
    trackPreviewView(true, 'e1', 'invalid');
    trackClaimStart(true, 'e1');
    trackPreviewPublishStart(true, 'e1');
    trackPreviewPublishCancel(true, 'e1', 2);
    trackPreviewPublish(true, 'e1', 'countdown');
    trackClaimComplete(true, 'e1');
    expect(sendGAEvent).not.toHaveBeenCalled();
  });
});
