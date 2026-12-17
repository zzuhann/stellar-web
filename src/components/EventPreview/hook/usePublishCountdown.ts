'use client';

import { useEffect, useRef, useState } from 'react';

export const PUBLISH_COUNTDOWN_SECONDS = 5;

// Whole seconds still shown on the ring: 5 right after start, 1 in the last second, 0 when done
export function secondsLeftAt(deadline: number, now: number): number {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

/**
 * 5 秒倒數，到 0 呼叫一次 onDone。用 deadline 算剩幾秒，而不是每秒減 1，
 * 分頁切到背景時 setInterval 被節流也不會倒數變慢。
 * paused 時停住（例如上架 API 送出中），不會重複觸發 onDone。
 */
export function usePublishCountdown(onDone: () => void, paused = false) {
  const [deadline] = useState(() => Date.now() + PUBLISH_COUNTDOWN_SECONDS * 1000);
  const [secondsLeft, setSecondsLeft] = useState(PUBLISH_COUNTDOWN_SECONDS);
  const onDoneRef = useRef(onDone);
  const firedRef = useRef(false);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (paused || firedRef.current) return;
    const tick = () => {
      const left = secondsLeftAt(deadline, Date.now());
      setSecondsLeft(left);
      if (left === 0 && !firedRef.current) {
        firedRef.current = true;
        onDoneRef.current();
      }
    };
    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
  }, [deadline, paused]);

  // Reads the live value for GA (preview_publish_cancel.seconds_left)
  const getSecondsLeft = () => secondsLeftAt(deadline, Date.now());

  return { secondsLeft, getSecondsLeft };
}
