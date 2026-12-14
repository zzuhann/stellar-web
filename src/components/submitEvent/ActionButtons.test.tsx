import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ComponentProps } from 'react';
import ActionButtons from './ActionButtons';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

type Props = ComponentProps<typeof ActionButtons>;

function renderButtons(overrides: Partial<Props> = {}) {
  const props: Props = {
    mode: 'edit',
    currentStep: 2,
    handleNextStep: vi.fn(),
    handlePrevStep: vi.fn(),
    createEventPending: false,
    updateEventPending: false,
    resubmitEventPending: false,
    handleSubmit: vi.fn(() => vi.fn()) as unknown as Props['handleSubmit'],
    onSubmit: vi.fn(),
    onInvalidSubmit: vi.fn(),
    existingEventStatus: 'pending',
    ...overrides,
  };
  return render(<ActionButtons {...props} />);
}

describe('ActionButtons 編輯模式', () => {
  afterEach(cleanup);

  it('一般編輯：送出按鈕是「更新」，送出中顯示「更新中...」', () => {
    renderButtons();
    expect(screen.getByRole('button', { name: '更新' })).toBeTruthy();
    cleanup();
    renderButtons({ updateEventPending: true });
    expect(screen.getByText('更新中...')).toBeTruthy();
  });

  it('認領後第一次進來：送出按鈕跟建立活動一樣是「送出投稿」，送出中顯示「投稿中...」', () => {
    renderButtons({ fromClaim: true });
    expect(screen.getByRole('button', { name: '送出投稿' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '更新' })).toBeNull();
    cleanup();
    renderButtons({ fromClaim: true, updateEventPending: true });
    expect(screen.getByText('投稿中...')).toBeTruthy();
  });

  it('認領後帶 onDelete：左邊是「刪除」（不是取消），按了呼叫 onDelete', () => {
    const onDelete = vi.fn();
    renderButtons({ fromClaim: true, onDelete });
    expect(screen.queryByRole('button', { name: '取消' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '刪除' }));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('一般編輯：左邊還是「取消」', () => {
    renderButtons();
    expect(screen.getByRole('button', { name: '取消' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '刪除' })).toBeNull();
  });
});
