import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { artistsApi, eventsApi } from '@/lib/api';
import type { Artist, CoffeeEvent } from '@/types';
import AdminReview from './index';

let params = 'tab=artists';
const replace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(params),
  usePathname: () => '/admin-new/review',
}));
vi.mock('@/components/admin-new/AdminSidebar', () => ({ default: () => null }));
vi.mock('@/components/events/EventPreviewModal', () => ({
  default: ({ event }: { event: CoffeeEvent }) => <div role="dialog">預覽 {event.title}</div>,
}));
vi.mock('@/lib/firebase', () => ({ auth: { currentUser: null } }));
vi.mock('@/lib/revalidate', () => ({ revalidatePublicPages: vi.fn() }));
vi.mock('@/lib/toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/lib/api', () => ({
  artistsApi: {
    getAll: vi.fn(),
    approve: vi.fn(),
    reject: vi.fn(),
    review: vi.fn(),
    batchReview: vi.fn(),
    update: vi.fn(),
  },
  eventsApi: {
    admin: {
      getPending: vi.fn(),
      approve: vi.fn(),
      reject: vi.fn(),
      batchReview: vi.fn(),
    },
  },
}));

const getArtists = vi.mocked(artistsApi.getAll);
const getPending = vi.mocked(eventsApi.admin.getPending);
const approveEvent = vi.mocked(eventsApi.admin.approve);
const rejectEvent = vi.mocked(eventsApi.admin.reject);
const batchReviewEvents = vi.mocked(eventsApi.admin.batchReview);

const artist = (id: string, stageName = id) =>
  ({ id, stageName, status: 'pending', createdAt: '2026-07-12T00:00:00.000Z' }) as Artist;
const event = (id: string, source?: unknown) =>
  ({
    id,
    title: `活動${id}`,
    artists: [],
    source,
    status: 'pending',
    createdAt: '2026-07-12T00:00:00.000Z',
    datetime: {
      start: { _seconds: 1784160000, _nanoseconds: 0 },
      end: { _seconds: 1784246400, _nanoseconds: 0 },
    },
  }) as unknown as CoffeeEvent;

const never = () => new Promise<never>(() => {});

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  // New element each time: rerendering the same element would bail out and skip useSearchParams
  const ui = () => (
    <QueryClientProvider client={client}>
      <AdminReview />
    </QueryClientProvider>
  );
  const view = render(ui());
  return { ...view, goto: (query: string) => ((params = query), view.rerender(ui())) };
}

beforeEach(() => {
  params = 'tab=artists';
  getArtists.mockResolvedValue([artist('a1'), artist('a2')]);
  getPending.mockResolvedValue([
    event('i1', 'import'),
    event('i2', 'import'),
    event('i3', 'import'),
    event('s1', 'submission'),
  ]);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const selectedTab = () =>
  screen.getAllByRole('tab').filter((tab) => tab.getAttribute('aria-selected') === 'true');

describe('AdminReview 分頁與歸類', () => {
  // TC-025
  it('待審活動依 source 分到匯入／使用者投稿，缺值與非法值歸使用者投稿，每筆只出現一次', async () => {
    getPending.mockResolvedValue([
      event('i1', 'import'),
      event('i2', 'import'),
      event('s1', 'submission'),
      event('m1'),
      event('f1', 'foo'),
    ]);
    params = 'tab=events-import';
    const { goto } = renderPage();
    expect(await screen.findAllByRole('heading', { level: 3 })).toHaveLength(2);

    goto('tab=events-submission');
    const titles = (await screen.findAllByRole('heading', { level: 3 })).map((h) => h.textContent);
    expect(titles).toEqual(['活動s1', '活動m1', '活動f1']);
  });

  // TC-031
  it('三個分頁同時顯示筆數，accessible name 含單位，切換後列表筆數一致', async () => {
    const { goto } = renderPage();
    expect(await screen.findByRole('tab', { name: '待審藝人，2 筆' })).toBeTruthy();
    expect(await screen.findByRole('tab', { name: '生咖・匯入，3 筆' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: '生咖・使用者投稿，1 筆' })).toBeTruthy();

    goto('tab=events-import');
    expect(await screen.findAllByRole('heading', { level: 3 })).toHaveLength(3);
    goto('tab=events-submission');
    expect(await screen.findAllByRole('heading', { level: 3 })).toHaveLength(1);
  });

  // TC-032
  it('載入中三個分頁都不顯示數字（也不是 0）', () => {
    getArtists.mockReturnValue(never());
    getPending.mockReturnValue(never());
    renderPage();
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((tab) => tab.textContent)).toEqual([
      '待審藝人',
      '生咖・匯入',
      '生咖・使用者投稿',
    ]);
  });

  // TC-033
  it.each([
    {
      name: '活動 API 失敗',
      setup: () => getPending.mockRejectedValue(new Error('500')),
      names: ['待審藝人，2 筆', '生咖・匯入', '生咖・使用者投稿'],
    },
    {
      name: '藝人 API 失敗',
      setup: () => getArtists.mockRejectedValue(new Error('500')),
      names: ['待審藝人', '生咖・匯入，3 筆', '生咖・使用者投稿，1 筆'],
    },
  ])('$name：只有失敗那份資料的分頁不顯示數字，且仍可點', async ({ setup, names }) => {
    setup();
    renderPage();
    for (const name of names) {
      await screen.findByRole('tab', { name });
    }
    await waitFor(() =>
      expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual(
        names.map((n) => n.replace(/，(\d+) 筆/, '$1'))
      )
    );
    screen
      .getAllByRole('tab')
      .forEach((tab) => expect((tab as HTMLButtonElement).disabled).toBe(false));
  });

  // TC-035
  it('成功但空的分頁顯示 0 與該分頁空狀態', async () => {
    getPending.mockResolvedValue([event('i1', 'import')]);
    params = 'tab=events-submission';
    renderPage();
    expect(await screen.findByRole('tab', { name: '生咖・使用者投稿，0 筆' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: '沒有待審的使用者投稿' })).toBeTruthy();
  });

  // TC-038
  it.each([
    ['artists', '沒有待審藝人'],
    ['events-import', '沒有待審的匯入生咖'],
    ['events-submission', '沒有待審的使用者投稿'],
  ])('?tab=%s 無資料時標題為「%s」', async (tab, title) => {
    getArtists.mockResolvedValue([]);
    getPending.mockResolvedValue([]);
    params = `tab=${tab}`;
    renderPage();
    expect(await screen.findByRole('heading', { name: title })).toBeTruthy();
  });

  // TC-040
  it.each([
    ['tab=artists', '待審藝人'],
    ['tab=events-import', '生咖・匯入'],
    ['tab=events-submission', '生咖・使用者投稿'],
    ['', '待審藝人'],
    ['tab=foo', '待審藝人'],
    ['tab=', '待審藝人'],
    ['tab=events', '生咖・使用者投稿'],
  ])('網址 "%s" 落在「%s」', async (query, label) => {
    params = query;
    renderPage();
    await screen.findAllByRole('tab');
    expect(selectedTab()).toHaveLength(1);
    expect(selectedTab()[0].textContent).toContain(label);
  });

  // TC-041
  it('點分頁按鈕用 router.replace 更新網址', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole('tab', { name: /生咖・匯入/ }));
    expect(replace).toHaveBeenCalledWith('?tab=events-import', { scroll: false });
  });

  // TC-042
  it('鍵盤 Tab + Enter／空白可切換分頁，aria-selected 只在目前分頁', async () => {
    const user = userEvent.setup();
    const { goto } = renderPage();
    const importTab = await screen.findByRole('tab', { name: '生咖・匯入，3 筆' });
    const submissionTab = screen.getByRole('tab', { name: '生咖・使用者投稿，1 筆' });
    expect(selectedTab()).toHaveLength(1);

    // Reach the tab with real Tab presses so a tabIndex={-1} regression would fail
    for (let i = 0; i < 10 && document.activeElement !== importTab; i++) await user.tab();
    expect(document.activeElement).toBe(importTab);
    await user.keyboard('{Enter}');
    expect(replace).toHaveBeenLastCalledWith('?tab=events-import', { scroll: false });
    goto('tab=events-import');
    expect(selectedTab().map((tab) => tab.textContent)).toEqual(['生咖・匯入3']);

    await user.tab();
    expect(document.activeElement).toBe(submissionTab);
    await user.keyboard(' ');
    expect(replace).toHaveBeenLastCalledWith('?tab=events-submission', { scroll: false });
    goto('tab=events-submission');
    expect(selectedTab().map((tab) => tab.textContent)).toEqual(['生咖・使用者投稿1']);
  });

  it('審核進行中分頁停用', async () => {
    const user = userEvent.setup();
    approveEvent.mockReturnValue(never());
    params = 'tab=events-submission';
    renderPage();
    await user.click(await screen.findByRole('button', { name: '通過' }));
    await waitFor(() =>
      screen
        .getAllByRole('tab')
        .forEach((tab) => expect((tab as HTMLButtonElement).disabled).toBe(true))
    );
  });
});

describe('AdminReview 分頁內審核', () => {
  // TC-036
  it('單筆通過與填原因退回各打對應 API，該筆消失且該分頁筆數減 1、另一個分頁不變', async () => {
    const user = userEvent.setup();
    getPending
      .mockResolvedValueOnce([event('s1', 'submission'), event('s2'), event('i1', 'import')])
      .mockResolvedValueOnce([event('s2'), event('i1', 'import')])
      .mockResolvedValue([event('i1', 'import')]);
    approveEvent.mockResolvedValue(undefined as never);
    rejectEvent.mockResolvedValue(undefined as never);
    params = 'tab=events-submission';
    renderPage();
    await screen.findByRole('tab', { name: '生咖・使用者投稿，2 筆' });

    await user.click(screen.getAllByRole('button', { name: '通過' })[0]);
    expect(approveEvent).toHaveBeenCalledWith('s1');
    await screen.findByRole('tab', { name: '生咖・使用者投稿，1 筆' });
    expect(screen.getByRole('tab', { name: '生咖・匯入，1 筆' })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: '拒絕' }));
    await user.type(screen.getByRole('textbox'), '資訊不足');
    await user.click(screen.getByRole('button', { name: '確認拒絕' }));
    expect(rejectEvent).toHaveBeenCalledWith('s2', { reason: '資訊不足' });
    await screen.findByRole('tab', { name: '生咖・使用者投稿，0 筆' });
    expect(screen.getByRole('tab', { name: '生咖・匯入，1 筆' })).toBeTruthy();
  });

  // TC-039
  it('匯入分頁點預覽開啟該筆活動', async () => {
    const user = userEvent.setup();
    params = 'tab=events-import';
    renderPage();
    await user.click((await screen.findAllByRole('button', { name: '預覽' }))[1]);
    expect(within(screen.getByRole('dialog')).getByText('預覽 活動i2')).toBeTruthy();
  });

  it('標記已存在不開 dialog，直接送出固定拒絕原因', async () => {
    const user = userEvent.setup();
    vi.mocked(artistsApi.review).mockResolvedValue(undefined as never);
    renderPage();
    await user.click((await screen.findAllByRole('button', { name: '已存在' }))[0]);
    expect(artistsApi.review).toHaveBeenCalledWith('a1', { status: 'exists' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('切換不同藝人開啟設定團名 dialog 時，不殘留前一位藝人的團名', async () => {
    const user = userEvent.setup();
    getArtists.mockResolvedValue([
      { ...artist('artist-a', 'A'), groupNames: ['GroupA'] },
      { ...artist('artist-b', 'B'), groupNames: ['GroupB'] },
    ]);
    renderPage();

    await user.click((await screen.findAllByRole('button', { name: '通過' }))[0]);
    expect((screen.getByLabelText('團名 1') as HTMLInputElement).value).toBe('GroupA');
    await user.click(screen.getByRole('button', { name: '取消' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    await user.click(screen.getAllByRole('button', { name: '通過' })[1]);
    expect((screen.getByLabelText('團名 1') as HTMLInputElement).value).toBe('GroupB');
    expect(screen.queryByDisplayValue('GroupA')).toBeNull();
  });
});

describe('AdminReview 勾選', () => {
  // TC-045
  it.each([
    ['點分頁按鈕', 'click', 'tab=events-submission', '全選（0/1）'],
    ['改網址', 'url', 'tab=events-submission', '全選（0/1）'],
    // AdminSidebar「待審核」links to /admin-new/review with no tab, which lands on artists
    ['側欄「待審核」連結', 'sidebar', '', '全選（0/2）'],
  ])('%s切換分頁會清空勾選，切回也無勾選', async (_name, how, target, emptyLabel) => {
    const user = userEvent.setup();
    params = 'tab=events-import';
    const { goto } = renderPage();
    await user.click(await screen.findByLabelText('選擇 活動i1'));
    await user.click(screen.getByLabelText('選擇 活動i2'));
    expect(screen.getByText('全選（2/3）')).toBeTruthy();

    if (how === 'click') {
      await user.click(screen.getByRole('tab', { name: /生咖・使用者投稿/ }));
      expect(replace).toHaveBeenCalledWith('?tab=events-submission', { scroll: false });
    }
    goto(target);
    expect(await screen.findByText(emptyLabel)).toBeTruthy();
    expect(screen.queryByRole('button', { name: '批次通過' })).toBeNull();

    goto('tab=events-import');
    expect(await screen.findByText('全選（0/3）')).toBeTruthy();
    expect(screen.queryByRole('button', { name: '批次通過' })).toBeNull();
  });

  // TC-046
  it('沒有殘留勾選時，批次通過送出正好勾選的 id，完成後清空勾選', async () => {
    const user = userEvent.setup();
    batchReviewEvents.mockResolvedValue(undefined as never);
    params = 'tab=events-import';
    renderPage();
    await user.click(await screen.findByLabelText('選擇 活動i1'));
    await user.click(screen.getByLabelText('選擇 活動i3'));
    await user.click(screen.getByRole('button', { name: '批次通過' }));

    expect(batchReviewEvents).toHaveBeenCalledWith([
      { eventId: 'i1', status: 'approved' },
      { eventId: 'i3', status: 'approved' },
    ]);
    expect(await screen.findByText('全選（0/3）')).toBeTruthy();
  });

  describe('已勾選但不在目前列表的 id 不會被送出', () => {
    const setup = async () => {
      const user = userEvent.setup();
      getPending
        .mockResolvedValueOnce([event('s1', 'submission'), event('s2'), event('s3'), event('s4')])
        .mockResolvedValue([event('s1', 'submission'), event('s2')]);
      approveEvent.mockResolvedValue(undefined as never);
      params = 'tab=events-submission';
      renderPage();
      await user.click(await screen.findByLabelText('全選（0/4）'));
      // approve s4 alone: list refetches without s3 (handled by another admin) while s3 stays selected
      await user.click(screen.getAllByRole('button', { name: '通過' })[3]);
      await screen.findByText('全選（2/2）');
      return user;
    };

    // TC-046
    it('批次通過', async () => {
      const user = await setup();
      await user.click(screen.getByRole('button', { name: '批次通過' }));
      expect(batchReviewEvents).toHaveBeenCalledWith([
        { eventId: 's1', status: 'approved' },
        { eventId: 's2', status: 'approved' },
      ]);
    });

    // TC-046
    it('批次退回', async () => {
      const user = await setup();
      await user.click(screen.getByRole('button', { name: '批次拒絕' }));
      await user.type(screen.getByRole('textbox'), '重複');
      await user.click(screen.getByRole('button', { name: '確認拒絕' }));
      expect(batchReviewEvents).toHaveBeenCalledWith([
        { eventId: 's1', status: 'rejected', reason: '重複' },
        { eventId: 's2', status: 'rejected', reason: '重複' },
      ]);
    });
  });
});

describe('AdminReview 匯入分頁狀態篩選', () => {
  const imported = (id: string, createdByRole: 'admin' | 'user') =>
    ({ ...event(id, 'import'), createdByRole }) as CoffeeEvent;

  beforeEach(() => {
    getPending.mockResolvedValue([
      imported('w1', 'admin'),
      imported('w2', 'admin'),
      imported('c1', 'user'),
      event('s1', 'submission'),
    ]);
    params = 'tab=events-import';
  });

  const cardTitles = () =>
    screen.queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);

  it('兩個篩選預設都勾、顯示全部；全選預設不勾', async () => {
    renderPage();
    await screen.findByText('全選（0/3）');
    expect((screen.getByLabelText('等主辦回覆') as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText('主辦已接手') as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText('全選（0/3）') as HTMLInputElement).checked).toBe(false);
    expect(cardTitles()).toEqual(['活動w1', '活動w2', '活動c1']);
  });

  it('取消「主辦已接手」：只剩等主辦回覆；全選數字跟著篩選，分頁筆數不變', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('全選（0/3）');
    await user.click(screen.getByLabelText('主辦已接手'));

    expect(cardTitles()).toEqual(['活動w1', '活動w2']);
    expect(screen.getByRole('tab', { name: '生咖・匯入，3 筆' })).toBeTruthy();
    await user.click(screen.getByLabelText('全選（0/2）'));
    expect(screen.getByText('全選（2/2）')).toBeTruthy();
  });

  it('改篩選時，被藏起來的卡片從已選取移除，批次通過不會送到看不到的卡', async () => {
    const user = userEvent.setup();
    approveEvent.mockResolvedValue(undefined as never);
    renderPage();
    await user.click(await screen.findByLabelText('選擇 活動w1'));
    await user.click(screen.getByLabelText('選擇 活動c1'));
    expect(screen.getByText('全選（2/3）')).toBeTruthy();

    await user.click(screen.getByLabelText('主辦已接手'));
    expect(screen.getByText('全選（1/2）')).toBeTruthy();
    // Showing it again does not bring the selection back
    await user.click(screen.getByLabelText('主辦已接手'));
    expect(screen.getByText('全選（1/3）')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: '批次通過' }));
    // A single selected id goes through the single-approve API
    expect(approveEvent).toHaveBeenCalledWith('w1');
    expect(batchReviewEvents).not.toHaveBeenCalled();
  });

  it('兩個都不勾：空列表＋空狀態，篩選勾選框還在可以勾回來', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('全選（0/3）');
    await user.click(screen.getByLabelText('等主辦回覆'));
    await user.click(screen.getByLabelText('主辦已接手'));

    expect(cardTitles()).toEqual([]);
    expect(screen.getByText('沒有待審的匯入生咖')).toBeTruthy();
    expect((screen.getByLabelText('全選（0/0）') as HTMLInputElement).disabled).toBe(true);
    await user.click(screen.getByLabelText('等主辦回覆'));
    expect(cardTitles()).toEqual(['活動w1', '活動w2']);
  });

  it('其他分頁沒有狀態篩選', async () => {
    params = 'tab=events-submission';
    renderPage();
    await screen.findByText('全選（0/1）');
    expect(screen.queryByLabelText('等主辦回覆')).toBeNull();
    expect(screen.queryByLabelText('主辦已接手')).toBeNull();
  });
});
