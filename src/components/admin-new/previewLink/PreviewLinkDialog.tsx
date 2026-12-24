'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle, Description } from '@headlessui/react';
import { css } from '@/styled-system/css';
import { buildPreviewDmUrl, type DmPlatform } from '@/utils/previewLink';
import DmPlatformToggle from './DmPlatformToggle';
import { copyPreviewLink } from './copyPreviewLink';

const dialogRoot = css({ position: 'relative', zIndex: 50 });

const backdrop = css({ position: 'fixed', inset: 0, background: 'rgba(20, 30, 40, 0.45)' });

const panelWrapper = css({
  position: 'fixed',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '4',
});

const panel = css({
  width: '100%',
  maxWidth: '600px',
  maxHeight: 'calc(100dvh - token(spacing.8))',
  overflowY: 'auto',
  background: 'white',
  borderRadius: 'radius.xl',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.18)',
  padding: '7',
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
});

const title = css({
  margin: 0,
  fontSize: '20px',
  lineHeight: '28px',
  fontWeight: 'bold',
  color: 'stellarBlue.700',
});

const desc = css({ marginTop: '1.5', textStyle: 'bodySmall', color: 'color.text.secondary' });

const field = css({ display: 'flex', flexDirection: 'column', gap: '2' });

const label = css({ textStyle: 'bodySmall', fontWeight: 'semibold', color: 'color.text.primary' });

const linkRow = css({ display: 'flex', gap: '2' });

const linkInput = css({
  flex: 1,
  minWidth: 0,
  height: '44px',
  border: '1px solid',
  borderColor: 'color.border.medium',
  borderRadius: 'radius.md',
  paddingX: '3',
  textStyle: 'bodySmall',
  color: 'color.text.primary',
  background: 'color.background.secondary',
});

const primaryButton = css({
  height: '44px',
  paddingX: '4.5',
  flexShrink: 0,
  borderRadius: 'radius.md',
  background: 'color.primary',
  color: 'white',
  textStyle: 'body',
  fontWeight: 'semibold',
  cursor: 'pointer',
  '&:hover': { background: 'color.primaryHover' },
});

const infoBox = css({
  background: 'color.info.background',
  border: '1px solid',
  borderColor: 'color.info.border',
  borderRadius: 'radius.lg',
  paddingY: '3',
  paddingX: '3.5',
  textStyle: 'caption',
  lineHeight: '1.6',
  color: 'color.info.text',
  overflowWrap: 'anywhere',
});

const footer = css({ display: 'flex', justifyContent: 'flex-end', gap: '3' });

const secondaryLink = css({
  height: '44px',
  paddingX: '4.5',
  display: 'flex',
  alignItems: 'center',
  borderRadius: 'radius.md',
  border: '1px solid',
  borderColor: 'color.border.medium',
  color: 'color.text.primary',
  textStyle: 'body',
  fontWeight: 'semibold',
  '&:hover': { background: 'color.background.secondary' },
});

export interface CreatedPreviewEvent {
  id: string;
  slug?: string | null;
  previewKey: string;
}

interface PreviewLinkDialogProps {
  event: CreatedPreviewEvent | null;
  onClose: () => void;
}

// 匯入建立成功後的「預覽連結已產生」視窗（畫布 ②）
export default function PreviewLinkDialog({ event, onClose }: PreviewLinkDialogProps) {
  const [platform, setPlatform] = useState<DmPlatform>('instagram');
  const url =
    event && typeof window !== 'undefined'
      ? buildPreviewDmUrl(window.location.origin, event.id, event.previewKey, platform)
      : '';

  return (
    <Dialog open={!!event} onClose={onClose} className={dialogRoot}>
      <DialogBackdrop className={backdrop} />
      <div className={panelWrapper}>
        <DialogPanel className={panel}>
          <div>
            <DialogTitle className={title}>活動已建立，預覽連結已產生</DialogTitle>
            <Description className={desc}>
              活動在待審核「匯入」分頁，還不會公開。把連結私訊給主辦；主辦回覆後到待審核處理，也可以在那裡再複製連結。
            </Description>
          </div>

          <div className={field}>
            <span className={label}>私訊平台</span>
            <DmPlatformToggle value={platform} onChange={setPlatform} />
          </div>

          <div className={field}>
            <label htmlFor="preview-link-input" className={label}>
              預覽連結
            </label>
            <div className={linkRow}>
              <input
                id="preview-link-input"
                readOnly
                value={url}
                className={linkInput}
                onFocus={(e) => e.currentTarget.select()}
              />
              <button
                type="button"
                className={primaryButton}
                onClick={() => event && copyPreviewLink(event.id, event.previewKey, platform)}
              >
                複製連結
              </button>
            </div>
          </div>

          <div className={infoBox}>
            上架後的正式網址：stellar-zone.com/event/{event?.slug || event?.id}
            <br />
            連結會在上架、刪除、被認領、活動結束，或重新產生連結時失效。
          </div>

          <div className={footer}>
            <Link href="/admin-new/review?tab=events-import" className={secondaryLink}>
              前往待審核
            </Link>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
