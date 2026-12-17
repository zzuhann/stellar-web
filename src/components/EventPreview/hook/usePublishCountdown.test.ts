import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  PUBLISH_COUNTDOWN_SECONDS,
  secondsLeftAt,
  usePublishCountdown,
} from './usePublishCountdown';

describe('secondsLeftAt', () => {
  it('剛開始顯示 5，最後一秒顯示 1，時間到是 0，不會變負數', () => {
    const deadline = 10_000;
    expect(secondsLeftAt(deadline, 5_000)).toBe(5);
    expect(secondsLeftAt(deadline, 5_001)).toBe(5);
    expect(secondsLeftAt(deadline, 6_000)).toBe(4);
    expect(secondsLeftAt(deadline, 9_999)).toBe(1);
    expect(secondsLeftAt(deadline, 10_000)).toBe(0);
    expect(secondsLeftAt(deadline, 99_000)).toBe(0);
  });
});

describe('usePublishCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-12T00:00:00Z'));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it(`倒數 ${PUBLISH_COUNTDOWN_SECONDS} 秒後呼叫一次 onDone，之後不再呼叫`, () => {
    const onDone = vi.fn();
    const { result } = renderHook(() => usePublishCountdown(onDone));
    expect(result.current.secondsLeft).toBe(5);

    act(() => vi.advanceTimersByTime(2_000));
    expect(result.current.secondsLeft).toBe(3);
    expect(onDone).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(3_000));
    expect(result.current.secondsLeft).toBe(0);
    expect(onDone).toHaveBeenCalledTimes(1);

    act(() => vi.advanceTimersByTime(5_000));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('getSecondsLeft 回傳當下剩幾秒（給「等一下」的 GA seconds_left）', () => {
    const { result } = renderHook(() => usePublishCountdown(vi.fn()));
    act(() => vi.advanceTimersByTime(1_500));
    expect(result.current.getSecondsLeft()).toBe(4);
  });

  it('paused（上架 API 送出中）時不會觸發 onDone', () => {
    const onDone = vi.fn();
    renderHook(() => usePublishCountdown(onDone, true));
    act(() => vi.advanceTimersByTime(10_000));
    expect(onDone).not.toHaveBeenCalled();
  });

  it('卸載（按「等一下」離開倒數畫面）後不會上架', () => {
    const onDone = vi.fn();
    const { unmount } = renderHook(() => usePublishCountdown(onDone));
    act(() => vi.advanceTimersByTime(2_000));
    unmount();
    act(() => vi.advanceTimersByTime(10_000));
    expect(onDone).not.toHaveBeenCalled();
  });
});
