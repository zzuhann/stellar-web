import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CoffeeEvent } from '@/types';
import ReviewCard from './ReviewCard';

vi.mock('next/image', () => ({ default: () => null }));

const importEvent = (overrides: Partial<CoffeeEvent>) =>
  ({
    id: 'ev1',
    title: '匯入活動',
    artists: [],
    status: 'pending',
    source: 'import',
    createdAt: { _seconds: 1784160000, _nanoseconds: 0 },
    datetime: {
      start: { _seconds: 1784246400, _nanoseconds: 0 },
      end: { _seconds: 1784246400, _nanoseconds: 0 },
    },
    ...overrides,
  }) as CoffeeEvent;

function renderCard(item: CoffeeEvent) {
  return render(
    <ReviewCard
      item={item}
      selected={false}
      busy={false}
      onSelect={vi.fn()}
      onPreview={vi.fn()}
      onApprove={vi.fn()}
      onReject={vi.fn()}
      onCopyPreviewLink={vi.fn()}
      onRegeneratePreviewKey={vi.fn()}
    />
  );
}

afterEach(cleanup);

describe('ReviewCard 匯入分頁', () => {
  it('等主辦回覆：顯示標籤、投稿者管理員、建立日與開始日，有「複製連結」「重新產生」', () => {
    renderCard(importEvent({ createdByRole: 'admin', previewKey: 'pk' }));
    expect(screen.getByText('等主辦回覆')).toBeTruthy();
    expect(screen.getByText('管理員')).toBeTruthy();
    expect(screen.getByText('建立日')).toBeTruthy();
    expect(screen.getByText('活動開始日')).toBeTruthy();
    expect(screen.getByRole('button', { name: '複製連結' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '重新產生' })).toBeTruthy();
  });

  it('舊的匯入活動沒有 previewKey：只顯示「重新產生」', () => {
    renderCard(importEvent({ createdByRole: 'admin' }));
    expect(screen.queryByRole('button', { name: '複製連結' })).toBeNull();
    expect(screen.getByRole('button', { name: '重新產生' })).toBeTruthy();
  });

  it('主辦已接手：顯示標籤與主辦 email，沒有連結按鈕', () => {
    renderCard(
      importEvent({ createdByRole: 'user', createdByEmail: 'host@example.com', previewKey: 'pk' })
    );
    expect(screen.getByText('主辦已接手')).toBeTruthy();
    expect(screen.getByText('host@example.com')).toBeTruthy();
    expect(screen.queryByRole('button', { name: '複製連結' })).toBeNull();
    expect(screen.queryByRole('button', { name: '重新產生' })).toBeNull();
  });

  it('使用者投稿：沒有狀態標籤，維持「投稿於」', () => {
    renderCard(importEvent({ source: 'submission', createdByRole: 'user' }));
    expect(screen.queryByText('等主辦回覆')).toBeNull();
    expect(screen.queryByText('主辦已接手')).toBeNull();
    expect(screen.getByText(/投稿於/)).toBeTruthy();
  });
});
