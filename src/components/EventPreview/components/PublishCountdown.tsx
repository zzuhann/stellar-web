'use client';

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { css } from '@/styled-system/css';
import { usePublishCountdown } from '../hook/usePublishCountdown';
import type { PreviewPublishTrigger } from '@/lib/analytics/preview';
import {
  buttonRow,
  dialogBackdrop,
  dialogPanel,
  dialogRoot,
  dialogTitle,
  previewButton,
} from './styles';

const RING_SIZE = 120;
const RING_RADIUS = 54;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const centerWrapper = css({
  position: 'fixed',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  paddingX: '5',
});

const panel = css({ alignItems: 'center', textAlign: 'center' });

// 120px = RING_SIZE (literal so Panda can extract it)
const timer = css({ position: 'relative', width: '120px', height: '120px' });

const ringSvg = css({ transform: 'rotate(-90deg)' });

const ringProgress = css({
  // countdownRing goes from 0 to --ring-length (set inline from the circumference).
  // Keep this a literal: Panda only generates CSS for values it can read statically.
  // 5s = PUBLISH_COUNTDOWN_SECONDS
  animation: 'countdownRing 5s linear forwards',
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});

const timerCenter = css({
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
});

const timerNumber = css({
  fontSize: '40px',
  lineHeight: '44px',
  fontWeight: 'bold',
  color: 'stellarBlue.700',
  fontVariantNumeric: 'tabular-nums',
});

const timerLabel = css({ textStyle: 'caption', color: 'color.text.secondary' });

const bodyText = css({
  margin: 0,
  textStyle: 'bodySmall',
  lineHeight: '1.6',
  color: 'color.text.secondary',
});

const fullRow = css({ alignSelf: 'stretch' });

interface PublishCountdownProps {
  eventTitle: string;
  publishing: boolean;
  onPublish: (trigger: PreviewPublishTrigger) => void;
  onCancel: (secondsLeft: number) => void;
}

// 倒數 5 秒上架（畫布 Publish-Countdown）：疊在預覽頁上的彈窗，到 0 或按「立即上架」就上架。
// Mount only while counting down: the timer starts when this mounts.
export default function PublishCountdown({
  eventTitle,
  publishing,
  onPublish,
  onCancel,
}: PublishCountdownProps) {
  const { secondsLeft, getSecondsLeft } = usePublishCountdown(
    () => onPublish('countdown'),
    publishing
  );

  // Esc and a click on the backdrop count as 等一下; nothing closes it while publishing
  const handleCancel = () => {
    if (!publishing) onCancel(getSecondsLeft());
  };

  return (
    <Dialog open onClose={handleCancel} role="alertdialog" className={dialogRoot}>
      <DialogBackdrop className={dialogBackdrop} />
      <div className={centerWrapper}>
        <DialogPanel className={`${dialogPanel} ${panel}`}>
          <DialogTitle className={dialogTitle}>{publishing ? '上架中…' : '即將上架'}</DialogTitle>
          <div
            role="timer"
            aria-live="polite"
            aria-label={`${secondsLeft} 秒後自動上架`}
            className={timer}
          >
            <svg
              aria-hidden="true"
              width={RING_SIZE}
              height={RING_SIZE}
              viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
              className={ringSvg}
            >
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                fill="none"
                stroke="var(--colors-gray-200)"
                strokeWidth="8"
              />
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                fill="none"
                stroke="var(--colors-stellar-blue-500)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={0}
                className={ringProgress}
                style={{ '--ring-length': `${RING_CIRCUMFERENCE}` } as React.CSSProperties}
              />
            </svg>
            <div className={timerCenter}>
              <span className={timerNumber}>{secondsLeft}</span>
              <span className={timerLabel}>秒後公開</span>
            </div>
          </div>
          <p className={bodyText}>「{eventTitle}」倒數結束後就會正式公開。</p>
          <div className={`${buttonRow} ${fullRow}`}>
            <button
              type="button"
              className={previewButton({ variant: 'neutral' })}
              disabled={publishing}
              onClick={handleCancel}
            >
              等一下
            </button>
            <button
              type="button"
              className={previewButton({ variant: 'primary' })}
              disabled={publishing}
              onClick={() => onPublish('skip')}
            >
              立即上架
            </button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
