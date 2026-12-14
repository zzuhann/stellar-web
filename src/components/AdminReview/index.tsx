'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { css, cva } from '@/styled-system/css';
import type { Artist, CoffeeEvent } from '@/types';
import AdminSidebar from '@/components/admin-new/AdminSidebar';
import Skeleton from '@/components/ui/Skeleton';
import ReviewCard from './components/ReviewCard';
import ReviewDialog from './components/ReviewDialog';
import BatchGroupNameDialog from './components/BatchGroupNameDialog';
import ArtistEditDialog from './components/ArtistEditDialog';
import { reviewButton } from './components/reviewButtonStyles';
import useAdminReview, { parseReviewTab, type ReviewTab } from './hook/useAdminReview';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import DmPlatformToggle from '@/components/admin-new/previewLink/DmPlatformToggle';
import { copyPreviewLink } from '@/components/admin-new/previewLink/copyPreviewLink';
import {
  getImportReviewState,
  IMPORT_REVIEW_STATE_LABELS,
  type DmPlatform,
  type ImportReviewState,
} from '@/utils/previewLink';

const IMPORT_STATES = Object.keys(IMPORT_REVIEW_STATE_LABELS) as ImportReviewState[];

// 匯入分頁的狀態篩選：狀態判斷不出來（null）的卡片只在全部勾選時出現
function matchesImportFilter(event: CoffeeEvent, filter: Set<ImportReviewState>): boolean {
  const state = getImportReviewState(event);
  return state ? filter.has(state) : filter.size === IMPORT_STATES.length;
}

// Lazy-load: pulls in swiper, only needed once a preview is opened
const EventPreviewModal = dynamic(() => import('@/components/events/EventPreviewModal'));

type DialogState =
  | { kind: 'reject'; item: Artist | CoffeeEvent | 'batch' }
  | { kind: 'groups'; item: Artist }
  | { kind: 'batch-groups' }
  | { kind: 'edit'; item: Artist }
  | { kind: 'preview'; item: CoffeeEvent }
  | { kind: 'regenerate'; item: CoffeeEvent }
  | null;

const pageWrapper = css({
  display: 'flex',
  minHeight: '100dvh',
  background: 'gray.50',
  paddingTop: '70px',
  color: 'color.text.primary',
});

const mainContent = css({
  minWidth: 0,
  flex: 1,
  paddingX: '4',
  paddingY: '8',
  md: { paddingX: '8' },
});

const contentInner = css({
  marginX: 'auto',
  maxWidth: '1152px',
});

const backLink = css({
  marginBottom: '3',
  display: 'inline-flex',
  minHeight: '44px',
  alignItems: 'center',
  fontSize: 'sm',
  fontWeight: 'medium',
  color: 'color.text.secondary',
  '&:hover': { color: 'color.primary' },
  md: { display: 'none' },
});

const headerSection = css({ marginBottom: '6' });

const eyebrowText = css({
  fontSize: 'sm',
  fontWeight: 'medium',
  color: 'color.primary',
});

const pageTitle = css({
  marginTop: '1',
  textStyle: 'h1',
  color: 'color.text.primary',
});

const pageDesc = css({
  marginTop: '2',
  fontSize: 'sm',
  color: 'color.text.secondary',
});

const tabList = css({
  marginBottom: '6',
  display: 'inline-flex',
  flexWrap: 'wrap',
  maxWidth: '100%',
  gap: '1',
  borderRadius: 'radius.xl',
  border: '1px solid',
  borderColor: 'color.border.light',
  background: 'white',
  padding: '1',
  boxShadow: 'shadow.sm',
});

const tabButton = cva({
  base: {
    minHeight: '44px',
    borderRadius: 'radius.lg',
    paddingX: '4',
    fontSize: 'sm',
    fontWeight: 'semibold',
    transition: 'background 0.15s ease, color 0.15s ease',
    cursor: 'pointer',
    border: 'none',
    background: 'none',
  },
  variants: {
    active: {
      true: { background: 'gray.700', color: 'white' },
      false: {
        color: 'color.text.secondary',
        '&:hover': { background: 'gray.100' },
      },
    },
  },
});

const tabCount = css({
  marginLeft: '1',
  fontWeight: 'normal',
});

const TABS: Array<{ value: ReviewTab; label: string; emptyTitle: string }> = [
  { value: 'artists', label: '待審藝人', emptyTitle: '沒有待審藝人' },
  { value: 'events-import', label: '生咖・匯入', emptyTitle: '沒有待審的匯入生咖' },
  {
    value: 'events-submission',
    label: '生咖・使用者投稿',
    emptyTitle: '沒有待審的使用者投稿',
  },
];

const dmPlatformBar = css({
  marginBottom: '4',
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '3',
  fontSize: 'sm',
  color: 'color.text.secondary',
});

const bulkActionsBar = css({
  marginBottom: '5',
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '3',
  borderRadius: 'radius.xl',
  border: '1px solid',
  borderColor: 'color.border.light',
  background: 'white',
  paddingX: '4',
  paddingY: '3',
});

const selectAllLabel = css({
  display: 'flex',
  minHeight: '44px',
  alignItems: 'center',
  gap: '3',
  fontSize: 'sm',
  fontWeight: 'medium',
  cursor: 'pointer',
});

const selectionRow = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: '5',
});

const selectAllCheckbox = css({
  width: '20px',
  height: '20px',
  accentColor: 'color.primary',
});

const bulkButtonsRow = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
});

const loadingGrid = css({
  display: 'grid',
  gap: '5',
  gridTemplateColumns: '1fr',
  sm: { gridTemplateColumns: 'repeat(2, 1fr)' },
  xl: { gridTemplateColumns: 'repeat(3, 1fr)' },
});

const loadingCard = css({
  aspectRatio: '4 / 3',
});

const errorBox = css({
  borderRadius: 'radius.xl',
  border: '1px solid',
  borderColor: 'red.200',
  background: 'white',
  padding: '8',
  textAlign: 'center',
});

const errorTitle = css({
  fontWeight: 'semibold',
  color: 'color.text.primary',
});

const retryButton = css({
  marginTop: '4',
  minHeight: '44px',
  borderRadius: 'radius.xl',
  background: 'gray.700',
  paddingX: '5',
  fontSize: 'sm',
  fontWeight: 'semibold',
  color: 'white',
  cursor: 'pointer',
  border: 'none',
});

const emptyBox = css({
  borderRadius: 'radius.xl',
  border: '1px dashed',
  borderColor: 'color.border.medium',
  background: 'white',
  paddingX: '6',
  paddingY: '16',
  textAlign: 'center',
});

const emptyTitleStyle = css({
  fontSize: 'lg',
  fontWeight: 'semibold',
  color: 'color.text.primary',
});

const emptyDesc = css({
  marginTop: '2',
  fontSize: 'sm',
  color: 'color.text.secondary',
});

const itemsGrid = css({
  display: 'grid',
  gap: '5',
  gridTemplateColumns: '1fr',
  sm: { gridTemplateColumns: 'repeat(2, 1fr)' },
  xl: { gridTemplateColumns: 'repeat(3, 1fr)' },
});

export default function AdminReview() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = parseReviewTab(searchParams.get('tab'));
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [selectionTab, setSelectionTab] = useState(tab);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [dmPlatform, setDmPlatform] = useState<DmPlatform>('instagram');
  const [importFilter, setImportFilter] = useState<Set<ImportReviewState>>(
    () => new Set(IMPORT_STATES)
  );
  const {
    artists,
    events,
    importEvents,
    submissionEvents,
    artistMutation,
    editArtistMutation,
    eventMutation,
    regeneratePreviewKeyMutation,
  } = useAdminReview();
  // Any tab change (button, URL, sidebar link) drops the selection
  if (selectionTab !== tab) {
    setSelectionTab(tab);
    setSelected(new Set());
  }
  const query = tab === 'artists' ? artists : events;
  const allItems: Array<Artist | CoffeeEvent> =
    tab === 'artists'
      ? (artists.data ?? [])
      : tab === 'events-import'
        ? importEvents
        : submissionEvents;
  // What the cards, 全選 and batch actions work on; tab counts still use allItems
  const items =
    tab === 'events-import'
      ? allItems.filter((item) => matchesImportFilter(item as CoffeeEvent, importFilter))
      : allItems;
  const filteredOut = items.length === 0 && allItems.length > 0;
  const loading = query.isLoading;
  const error = query.isError;
  const busy = artistMutation.isPending || eventMutation.isPending;
  const batchBusy = busy;
  const rejectItem = dialog?.kind === 'reject' ? dialog.item : null;
  // Only ids that are in the visible list may reach a batch request
  const selectedIds = items.filter(({ id }) => selected.has(id)).map(({ id }) => id);
  const tabCounts: Record<ReviewTab, number | undefined> = {
    artists: artists.isSuccess ? (artists.data ?? []).length : undefined,
    'events-import': events.isSuccess ? importEvents.length : undefined,
    'events-submission': events.isSuccess ? submissionEvents.length : undefined,
  };
  const emptyTitle = TABS.find(({ value }) => value === tab)?.emptyTitle;

  const toggleImportFilter = (state: ImportReviewState, checked: boolean) => {
    const nextFilter = new Set(importFilter);
    if (checked) nextFilter.add(state);
    else nextFilter.delete(state);
    setImportFilter(nextFilter);
    // Drop cards the filter hides, so a batch action never reaches a card you can't see
    setSelected((current) => {
      const visible = new Set(
        importEvents.filter((event) => matchesImportFilter(event, nextFilter)).map(({ id }) => id)
      );
      return new Set([...current].filter((id) => visible.has(id)));
    });
  };

  const changeTab = (next: ReviewTab) => {
    router.replace(`?tab=${next}`, { scroll: false });
  };
  const toggle = (id: string, checked: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  const finish = () => {
    setDialog(null);
    setSelected(new Set());
  };
  const deselect = (id: string) =>
    setSelected((current) => {
      if (!current.has(id)) return current;
      const next = new Set(current);
      next.delete(id);
      return next;
    });

  return (
    <div className={pageWrapper}>
      <AdminSidebar />
      <main className={mainContent}>
        <div className={contentInner}>
          <Link href="/admin-new" className={backLink}>
            ← 管理後台
          </Link>
          <div className={headerSection}>
            <p className={eyebrowText}>內容審核</p>
            <h1 className={pageTitle}>待審核</h1>
            <p className={pageDesc}>確認投稿內容後，通過或退回給投稿者。</p>
          </div>
          <div role="tablist" aria-label="審核類型" className={tabList}>
            {TABS.map(({ value, label }) => {
              const count = tabCounts[value];
              return (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={tab === value}
                  aria-label={count === undefined ? undefined : `${label}，${count} 筆`}
                  disabled={busy}
                  onClick={() => changeTab(value)}
                  className={tabButton({ active: tab === value })}
                >
                  {label}
                  {count !== undefined && <span className={tabCount}>{count}</span>}
                </button>
              );
            })}
          </div>
          {tab === 'events-import' && !loading && !error && allItems.length > 0 && (
            <div className={dmPlatformBar}>
              <span>複製預覽連結的私訊平台</span>
              <DmPlatformToggle value={dmPlatform} onChange={setDmPlatform} />
            </div>
          )}
          {!loading && !error && allItems.length > 0 && (
            <div className={bulkActionsBar}>
              <div className={selectionRow}>
                <label className={selectAllLabel}>
                  <input
                    type="checkbox"
                    disabled={busy || items.length === 0}
                    checked={items.length > 0 && selectedIds.length === items.length}
                    onChange={(event) =>
                      setSelected(
                        event.target.checked ? new Set(items.map(({ id }) => id)) : new Set()
                      )
                    }
                    className={selectAllCheckbox}
                  />
                  全選（{selectedIds.length}/{items.length}）
                </label>
                {tab === 'events-import' &&
                  IMPORT_STATES.map((state) => (
                    <label key={state} className={selectAllLabel}>
                      <input
                        type="checkbox"
                        disabled={busy}
                        checked={importFilter.has(state)}
                        onChange={(event) => toggleImportFilter(state, event.target.checked)}
                        className={selectAllCheckbox}
                      />
                      {IMPORT_REVIEW_STATE_LABELS[state]}
                    </label>
                  ))}
              </div>
              {selectedIds.length > 0 && (
                <div className={bulkButtonsRow}>
                  <button
                    type="button"
                    disabled={busy}
                    className={reviewButton({ kind: 'approve' })}
                    onClick={() =>
                      tab === 'artists'
                        ? setDialog({ kind: 'batch-groups' })
                        : eventMutation.mutate(
                            selectedIds.map((eventId) => ({
                              eventId,
                              status: 'approved',
                            })),
                            { onSuccess: finish }
                          )
                    }
                  >
                    批次通過
                  </button>
                  {tab === 'artists' && (
                    <button
                      type="button"
                      disabled={busy}
                      className={reviewButton({ kind: 'exists' })}
                      onClick={() =>
                        artistMutation.mutate(
                          selectedIds.map((artistId) => ({
                            artistId,
                            status: 'exists',
                            reason: '藝人已存在',
                          })),
                          { onSuccess: finish }
                        )
                      }
                    >
                      標記已存在
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    className={reviewButton({ kind: 'reject' })}
                    onClick={() => setDialog({ kind: 'reject', item: 'batch' })}
                  >
                    批次拒絕
                  </button>
                </div>
              )}
            </div>
          )}
          {loading && (
            <div className={loadingGrid}>
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton
                  key={index}
                  className={loadingCard}
                  width="100%"
                  height="auto"
                  borderRadius="12px"
                />
              ))}
            </div>
          )}
          {error && (
            <div role="alert" className={errorBox}>
              <p className={errorTitle}>載入待審資料失敗</p>
              <button type="button" onClick={() => query.refetch()} className={retryButton}>
                重試
              </button>
            </div>
          )}
          {!loading && !error && items.length === 0 && (
            <div className={emptyBox}>
              <h2 className={emptyTitleStyle}>{emptyTitle}</h2>
              <p className={emptyDesc}>
                {filteredOut ? '目前勾選的狀態沒有活動。' : '所有投稿都已處理完成。'}
              </p>
            </div>
          )}
          {!loading && !error && (
            <div className={itemsGrid}>
              {items.map((item) => (
                <ReviewCard
                  key={item.id}
                  item={item}
                  selected={selected.has(item.id)}
                  busy={busy}
                  onSelect={(checked) => toggle(item.id, checked)}
                  onEdit={'stageName' in item ? () => setDialog({ kind: 'edit', item }) : undefined}
                  onPreview={
                    'title' in item ? () => setDialog({ kind: 'preview', item }) : undefined
                  }
                  onApprove={() =>
                    'stageName' in item
                      ? setDialog({ kind: 'groups', item })
                      : eventMutation.mutate([{ eventId: item.id, status: 'approved' }], {
                          onSuccess: () => deselect(item.id),
                        })
                  }
                  onExists={
                    'stageName' in item
                      ? () =>
                          artistMutation.mutate(
                            [{ artistId: item.id, status: 'exists', reason: '藝人已存在' }],
                            { onSuccess: () => deselect(item.id) }
                          )
                      : undefined
                  }
                  onReject={() => setDialog({ kind: 'reject', item })}
                  onCopyPreviewLink={
                    'title' in item && item.previewKey
                      ? () => copyPreviewLink(item.id, item.previewKey as string, dmPlatform)
                      : undefined
                  }
                  onRegeneratePreviewKey={
                    'title' in item ? () => setDialog({ kind: 'regenerate', item }) : undefined
                  }
                />
              ))}
            </div>
          )}
        </div>
      </main>
      <ReviewDialog
        open={dialog?.kind === 'reject'}
        kind="reject"
        title="拒絕投稿"
        description={
          rejectItem === 'batch' ? `將拒絕選取的 ${selectedIds.length} 筆投稿` : undefined
        }
        busy={busy}
        onClose={() => setDialog(null)}
        onConfirm={(reason) => {
          if (tab === 'artists')
            artistMutation.mutate(
              (rejectItem === 'batch' ? selectedIds : [(rejectItem as Artist).id]).map(
                (artistId) => ({ artistId, status: 'rejected', reason: reason as string })
              ),
              { onSuccess: finish }
            );
          else
            eventMutation.mutate(
              (rejectItem === 'batch' ? selectedIds : [(rejectItem as CoffeeEvent).id]).map(
                (eventId) => ({ eventId, status: 'rejected', reason: reason as string })
              ),
              { onSuccess: finish }
            );
        }}
      />
      <ReviewDialog
        // 這個 dialog 常駐掛載、不會隨審核目標切換而卸載，內部 groups state 只在
        // mount 時從 initialValues 初始化過一次。用 key 讓切換到不同藝人時強制
        // remount，避免殘留上一位藝人的團名（架構與 ArtistEditDialog/EventPreviewModal
        // 依 target 切換即重新掛載的做法一致）。
        key={dialog?.kind === 'groups' ? dialog.item.id : 'groups-dialog-idle'}
        open={dialog?.kind === 'groups'}
        kind="groups"
        title="設定團名"
        initialValues={dialog?.kind === 'groups' ? dialog.item.groupNames : []}
        busy={busy}
        onClose={() => setDialog(null)}
        onConfirm={(groups) =>
          artistMutation.mutate(
            [
              {
                artistId: (dialog as Extract<DialogState, { kind: 'groups' }>).item.id,
                status: 'approved',
                groupNames: groups as string[],
              },
            ],
            { onSuccess: finish }
          )
        }
      />
      {dialog?.kind === 'batch-groups' && (
        <BatchGroupNameDialog
          artists={(artists.data ?? []).filter(({ id }) => selectedIds.includes(id))}
          busy={batchBusy}
          onClose={() => setDialog(null)}
          onConfirm={(values) =>
            artistMutation.mutate(
              selectedIds.map((artistId) => ({
                artistId,
                status: 'approved',
                groupNames: (
                  values[artistId] ??
                  artists.data?.find(({ id }) => id === artistId)?.groupNames?.join('、') ??
                  ''
                )
                  .split('、')
                  .map((name) => name.trim())
                  .filter(Boolean),
              })),
              { onSuccess: finish }
            )
          }
        />
      )}
      {dialog?.kind === 'edit' && (
        <ArtistEditDialog
          artist={dialog.item}
          busy={editArtistMutation.isPending}
          onClose={() => setDialog(null)}
          onSave={(data) =>
            editArtistMutation.mutate(
              { artistId: dialog.item.id, data },
              { onSuccess: () => setDialog(null) }
            )
          }
        />
      )}
      <ConfirmDialog
        open={dialog?.kind === 'regenerate'}
        title="重新產生預覽連結？"
        description="舊連結會馬上失效，主辦打開舊連結會看到「連結已失效」。重新產生後，記得把新連結私訊給主辦。"
        confirmLabel="重新產生"
        autoFocusCancel
        isLoading={regeneratePreviewKeyMutation.isPending}
        onClose={() => setDialog(null)}
        onConfirm={() => {
          if (dialog?.kind !== 'regenerate') return;
          regeneratePreviewKeyMutation.mutate(dialog.item.id, { onSuccess: () => setDialog(null) });
        }}
      />
      {dialog?.kind === 'preview' && (
        <EventPreviewModal event={dialog.item} isOpen onClose={() => setDialog(null)} />
      )}
    </div>
  );
}
