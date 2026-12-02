import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from 'vitest';
import { server } from '@/test/server';
import ArtistSearchModal from './ArtistSearchModal';

const push = vi.fn();
const toggleAuthModal = vi.fn();
const sendGAEvent = vi.fn();
let mockPathname = '/';
let mockUser: { uid: string } | null = { uid: 'user-1' };

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  usePathname: () => mockPathname,
}));

vi.mock('@next/third-parties/google', () => ({
  sendGAEvent: (...args: unknown[]) => sendGAEvent(...args),
}));

vi.mock('@/lib/auth-context', () => ({
  useAuth: () => ({ user: mockUser, toggleAuthModal }),
}));

// The axios instance imports the real Firebase app at module load
vi.mock('@/lib/firebase', () => ({ auth: { currentUser: null } }));

// Debounce itself is existing behavior; tests set the full value in one change event instead.
const debounceMode = vi.hoisted(() => ({ real: false }));
vi.mock('@/hooks/useDebounce', async () => {
  const actual = await vi.importActual<typeof import('@/hooks/useDebounce')>('@/hooks/useDebounce');
  return {
    useDebounce: <T,>(value: T, delay: number) => {
      const debounced = actual.useDebounce(value, delay);
      return debounceMode.real ? debounced : value;
    },
  };
});

vi.mock('@/hooks/useScrollLock', () => ({
  useScrollLock: () => {},
}));

vi.mock('next/image', () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} />
  ),
}));

vi.mock('../ArtistCard/ArtistCardLink', () => ({
  default: ({
    artist,
    onBeforeNavigate,
  }: {
    artist: { id: string; stageName: string };
    onBeforeNavigate?: () => void;
  }) => (
    <button type="button" onClick={onBeforeNavigate}>
      {artist.stageName}
    </button>
  ),
}));

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterAll(() => server.close());

interface Deferred {
  promise: Promise<void>;
  resolve: () => void;
}
function deferred(): Deferred {
  let resolve!: () => void;
  const promise = new Promise<void>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

const rawArtist = (id: string, stageName: string) => ({
  id,
  slug: id,
  stageName,
  realName: stageName,
  birthday: '2000-01-02',
  status: 'approved',
});

const venueFixture = (id: string, name: string, region = '台北') => ({
  id,
  name,
  address: '台北市',
  region,
  lat: 25,
  lng: 121,
  nearestMrt: null,
  mrtWalkMinutes: null,
  capacityRange: null,
  eventCount: 0,
  coverPhoto: null,
  status: 'active',
  transitStops: [{ type: 'mrt', station: '南京三民', walkMinutes: 3 }],
});

const venuesBody = (venues: ReturnType<typeof venueFixture>[], total = venues.length) => ({
  venues,
  pagination: { page: 1, limit: 3, total, totalPages: 1 },
});

type VenueResponder = (url: URL) => Response | Promise<Response>;
const artistRequests: URL[] = [];
const venueRequests: URL[] = [];

function mockApi({
  artists = (() => HttpResponse.json([])) as VenueResponder,
  venues = (() => HttpResponse.json(venuesBody([]))) as VenueResponder,
}: { artists?: VenueResponder; venues?: VenueResponder } = {}) {
  server.use(
    http.get('*/artists', ({ request }) => {
      const url = new URL(request.url);
      artistRequests.push(url);
      return artists(url);
    }),
    http.get('*/venues', ({ request }) => {
      const url = new URL(request.url);
      venueRequests.push(url);
      return venues(url);
    })
  );
}

const json = (body: unknown) => HttpResponse.json(body as Record<string, unknown>);
const fail = () => new HttpResponse(null, { status: 500 });

function makeClient() {
  // retry:1 mirrors the prod default's shape without its 1s/2s backoff; the venue hook must still not retry.
  return new QueryClient({
    defaultOptions: { queries: { retry: 1, retryDelay: 1, staleTime: 5 * 60 * 1000 } },
  });
}

type EntryPoint = 'header' | 'top_artists' | 'search_section' | 'submit_artist_page';

function renderModal({
  entryPoint = 'header',
  onClose = vi.fn(),
  client = makeClient(),
}: { entryPoint?: EntryPoint; onClose?: Mock; client?: QueryClient } = {}) {
  render(
    <QueryClientProvider client={client}>
      <ArtistSearchModal isOpen={true} onClose={onClose} entryPoint={entryPoint} />
    </QueryClientProvider>
  );
  return { onClose, client };
}

const input = () => screen.getByRole('textbox', { name: '搜尋藝人' });
const typeTerm = (value: string) => fireEvent.change(input(), { target: { value } });
const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 60)));
const searchEvents = () => sendGAEvent.mock.calls.filter((c) => c[1] === 'search');

beforeEach(() => {
  mockPathname = '/';
  mockUser = { uid: 'user-1' };
  artistRequests.length = 0;
  venueRequests.length = 0;
  debounceMode.real = false;
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  push.mockClear();
  toggleAuthModal.mockClear();
  sendGAEvent.mockClear();
});

describe('R1 venue section', () => {
  it('TC-006 shows the artist first, then a 場地 section with the venue link under it', async () => {
    const venueGate = deferred();
    mockApi({
      artists: () => json([rawArtist('a1', 'LUMI')]),
      venues: async () => {
        await venueGate.promise;
        return json(venuesBody([venueFixture('v1', 'LUMI LAB')]));
      },
    });
    renderModal();
    typeTerm('lumi lab');

    expect(await screen.findByText('LUMI')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: '場地' })).toBeNull();

    venueGate.resolve();
    const link = await screen.findByRole('link', { name: /LUMI LAB/ });
    expect(link.getAttribute('href')).toBe('/venues/v1');
    expect(screen.getByRole('heading', { name: '場地' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: '藝人' })).toBeTruthy();
    const order = screen.getByText('LUMI').compareDocumentPosition(link);
    expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('TC-007 renders only the first 3 venues in API order', async () => {
    mockApi({
      venues: () =>
        json(
          venuesBody(
            ['V-ONE', 'V-TWO', 'V-THREE', 'V-FOUR'].map((n, i) => venueFixture(`v${i}`, n)),
            4
          )
        ),
    });
    renderModal();
    typeTerm('v');

    await screen.findByRole('link', { name: /V-ONE/ });
    const names = screen
      .getAllByRole('link')
      .map((l) => l.textContent ?? '')
      .filter((t) => t.includes('V-'));
    expect(names).toHaveLength(3);
    expect(names[0]).toContain('V-ONE');
    expect(names[1]).toContain('V-TWO');
    expect(names[2]).toContain('V-THREE');
    expect(screen.queryByText(/V-FOUR/)).toBeNull();
  });

  it('TC-008 clicking a venue card sends click_venue_detail, then closes, then navigates', async () => {
    mockApi({ venues: () => json(venuesBody([venueFixture('v1', 'LUMI LAB')])) });
    const calls: string[] = [];
    sendGAEvent.mockImplementation((_e, name) => calls.push(`ga:${name}`));
    const onClose = vi.fn(() => calls.push('close'));
    push.mockImplementation((path: string) => calls.push(`push:${path}`));
    renderModal({ onClose });
    typeTerm('lumi lab');

    await userEvent.click(await screen.findByRole('link', { name: /LUMI LAB/ }));

    const tail = calls.filter((c) => c !== 'ga:search' && c !== 'ga:search_artist');
    expect(tail).toEqual(['ga:click_venue_detail', 'close', 'push:/venues/v1']);
  });
});

describe('R3 no venue results', () => {
  it('TC-009 shows no headings or venue section, and keeps the existing CTA and empty state', async () => {
    mockApi({
      artists: (url) =>
        json(url.searchParams.get('search') === 'lumi' ? [rawArtist('a1', 'LUMI')] : []),
    });
    renderModal();
    typeTerm('lumi');

    expect(await screen.findByText('LUMI')).toBeTruthy();
    await waitFor(() => expect(venueRequests).toHaveLength(1));
    await settle();
    expect(screen.queryByRole('heading', { name: '藝人' })).toBeNull();
    expect(screen.queryByRole('heading', { name: '場地' })).toBeNull();
    expect(screen.getByRole('button', { name: /點擊前往新增/ })).toBeTruthy();

    typeTerm('nobody');
    expect(await screen.findByText('找不到符合的結果')).toBeTruthy();
    expect(screen.getByRole('button', { name: /點擊前往新增/ })).toBeTruthy();
  });
});

describe('R4 venues only', () => {
  it('TC-010 lists the venue without the not-found empty state, with an 新增藝人 link', async () => {
    mockApi({ venues: () => json(venuesBody([venueFixture('v1', '邊境 Oblivion')])) });
    renderModal();
    typeTerm('邊境');

    expect(await screen.findByRole('link', { name: /邊境 Oblivion/ })).toBeTruthy();
    expect(screen.queryByText('找不到符合的結果')).toBeNull();
    expect(screen.getByText(/在找藝人嗎？/)).toBeTruthy();
    expect(screen.getByRole('button', { name: '新增藝人' })).toBeTruthy();
  });

  it.each([
    { label: 'logged out', loggedIn: false },
    { label: 'logged in', loggedIn: true },
  ])(
    'TC-011 新增藝人 behaves like the CTA when $label, and a double click fires once',
    async ({ loggedIn }) => {
      mockUser = loggedIn ? { uid: 'user-1' } : null;
      mockApi({ venues: () => json(venuesBody([venueFixture('v1', 'LUMI LAB')])) });
      const onClose = vi.fn();
      renderModal({ onClose });
      typeTerm('lumi lab');
      const addButton = await screen.findByRole('button', { name: '新增藝人' });

      vi.useFakeTimers({ shouldAdvanceTime: true });
      try {
        fireEvent.click(addButton);
        fireEvent.click(addButton);
        act(() => {
          vi.advanceTimersByTime(300);
        });
      } finally {
        vi.useRealTimers();
      }

      if (loggedIn) {
        expect(push).toHaveBeenCalledWith('/submit-artist');
        expect(toggleAuthModal).not.toHaveBeenCalled();
      } else {
        expect(toggleAuthModal).toHaveBeenCalledTimes(1);
        expect(toggleAuthModal).toHaveBeenCalledWith('/submit-artist');
        expect(push).not.toHaveBeenCalled();
      }
      expect(onClose).toHaveBeenCalled();
    }
  );
});

describe('R6 failures', () => {
  it('TC-014 venue 500: artist results and CTA stay, no error text, no headings', async () => {
    mockApi({ artists: () => json([rawArtist('a1', 'LUMI')]), venues: fail });
    renderModal();
    typeTerm('lumi');

    expect(await screen.findByText('LUMI')).toBeTruthy();
    await waitFor(() => expect(venueRequests).toHaveLength(1));
    await settle();
    expect(screen.getByRole('button', { name: /點擊前往新增/ })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: '場地' })).toBeNull();
    expect(screen.queryByRole('heading', { name: '藝人' })).toBeNull();
    expect(screen.queryByText(/錯誤|失敗/)).toBeNull();
  });

  it('TC-035 artist 500 behaves like zero artists: venues shown, or scenario 4 if venues also fail', async () => {
    mockApi({ artists: fail, venues: () => json(venuesBody([venueFixture('v1', 'LUMI LAB')])) });
    renderModal();
    typeTerm('lumi lab');

    expect(await screen.findByRole('link', { name: /LUMI LAB/ })).toBeTruthy();
    expect(screen.queryByText('找不到符合的結果')).toBeNull();
    expect(screen.getByRole('button', { name: '新增藝人' })).toBeTruthy();

    cleanup();
    mockApi({ artists: fail, venues: fail });
    renderModal();
    typeTerm('other');
    expect(await screen.findByText('找不到符合的結果')).toBeTruthy();
    expect(screen.getByRole('button', { name: /點擊前往新增/ })).toBeTruthy();
  });

  it('TC-015 zero artists and a failing venue request: scenario 4 after exactly one venue request', async () => {
    mockApi({ venues: fail });
    renderModal();
    typeTerm('nobody');

    expect(await screen.findByText('找不到符合的結果')).toBeTruthy();
    await settle();
    expect(venueRequests).toHaveLength(1);
    expect(screen.queryByText(/錯誤|失敗/)).toBeNull();
  });
});

describe('loading order', () => {
  it('TC-016 artist cards show at once; the venue section is appended below without replacing them', async () => {
    const venueGate = deferred();
    mockApi({
      artists: () => json([rawArtist('a1', 'LUMI')]),
      venues: async () => {
        await venueGate.promise;
        return json(venuesBody([venueFixture('v1', 'LUMI LAB')]));
      },
    });
    renderModal();
    typeTerm('lumi');

    const artistCard = await screen.findByText('LUMI');
    expect(screen.queryByRole('link', { name: /LUMI LAB/ })).toBeNull();
    expect(screen.queryByRole('heading', { name: '場地' })).toBeNull();

    venueGate.resolve();
    await screen.findByRole('link', { name: /LUMI LAB/ });
    expect(screen.getByText('LUMI')).toBe(artistCard);
  });

  it('TC-017 zero artists keeps loading until venues return, with no 找不到 flash', async () => {
    const venueGate = deferred();
    mockApi({
      venues: async () => {
        await venueGate.promise;
        return json(venuesBody([venueFixture('v1', 'LUMI LAB')]));
      },
    });
    renderModal();
    typeTerm('lumi lab');

    await waitFor(() => expect(artistRequests).toHaveLength(1));
    await settle();
    expect(screen.getByText('搜尋中...')).toBeTruthy();
    expect(screen.queryByText('找不到符合的結果')).toBeNull();

    venueGate.resolve();
    expect(await screen.findByRole('link', { name: /LUMI LAB/ })).toBeTruthy();
    expect(screen.queryByText('找不到符合的結果')).toBeNull();
  });

  it('TC-018 zero artists and zero venues end in scenario 4', async () => {
    const venueGate = deferred();
    mockApi({
      venues: async () => {
        await venueGate.promise;
        return json(venuesBody([]));
      },
    });
    renderModal();
    typeTerm('nobody');
    await settle();
    expect(screen.getByText('搜尋中...')).toBeTruthy();

    venueGate.resolve();
    expect(await screen.findByText('找不到符合的結果')).toBeTruthy();
  });
});

describe('R7 search event', () => {
  it('TC-019 sends once with result_count = artist count and venue_count = total, not the 3 shown', async () => {
    mockApi({
      artists: () => json([rawArtist('a1', 'A-ONE'), rawArtist('a2', 'A-TWO')]),
      venues: () =>
        json(
          venuesBody(
            [1, 2, 3].map((i) => venueFixture(`v${i}`, `V${i}`)),
            5
          )
        ),
    });
    renderModal();
    typeTerm('Lumi');

    await waitFor(() => expect(searchEvents()).toHaveLength(1));
    await settle();
    expect(searchEvents()).toHaveLength(1);
    expect(searchEvents()[0][2]).toEqual(
      expect.objectContaining({ search_term: 'lumi', result_count: 2, venue_count: 5 })
    );
  });

  it('TC-020 venue failure sends venue_count -1 and keeps result_count', async () => {
    mockApi({
      artists: () => json([rawArtist('a1', 'A-ONE'), rawArtist('a2', 'A-TWO')]),
      venues: fail,
    });
    renderModal();
    typeTerm('lumi');

    await waitFor(() => expect(searchEvents()).toHaveLength(1));
    expect(searchEvents()[0][2]).toEqual(
      expect.objectContaining({ result_count: 2, venue_count: -1 })
    );
  });

  it('TC-021 does not send while the venue request is pending, sends once it finishes', async () => {
    const venueGate = deferred();
    mockApi({
      artists: () => json([rawArtist('a1', 'A-ONE')]),
      venues: async () => {
        await venueGate.promise;
        return json(venuesBody([venueFixture('v1', 'LUMI LAB')]));
      },
    });
    renderModal();
    typeTerm('lumi');

    await screen.findByText('A-ONE');
    await settle();
    expect(searchEvents()).toHaveLength(0);

    venueGate.resolve();
    await waitFor(() => expect(searchEvents()).toHaveLength(1));
    expect(searchEvents()[0][2]).toEqual(expect.objectContaining({ venue_count: 1 }));
  });

  it('TC-022 submit_artist_page sends right after the artist request, without venue_count', async () => {
    mockApi({ artists: () => json([rawArtist('a1', 'A-ONE'), rawArtist('a2', 'A-TWO')]) });
    renderModal({ entryPoint: 'submit_artist_page' });
    typeTerm('lumi');

    await waitFor(() => expect(searchEvents()).toHaveLength(1));
    const payload = searchEvents()[0][2] as Record<string, unknown>;
    expect(payload.result_count).toBe(2);
    expect(payload.entry_point).toBe('submit_artist_page');
    expect('venue_count' in payload).toBe(false);
    expect(venueRequests).toHaveLength(0);
  });

  it('TC-023 artist failure sends no search event', async () => {
    mockApi({ artists: fail, venues: () => json(venuesBody([venueFixture('v1', 'LUMI LAB')])) });
    renderModal();
    typeTerm('lumi');

    await screen.findByRole('link', { name: /LUMI LAB/ });
    await settle();
    expect(searchEvents()).toHaveLength(0);
  });
});

describe('R12 results belong to the current term', () => {
  function mockSlowOldTerm() {
    const gateA = deferred();
    mockApi({
      artists: () => json([rawArtist('a1', 'A-ONE')]),
      venues: async (url) => {
        if (url.searchParams.get('search') === 'aaa') {
          await gateA.promise;
          return json(venuesBody([venueFixture('vA', 'OLD-TERM-VENUE')]));
        }
        return json(venuesBody([]));
      },
    });
    return gateA;
  }

  it('TC-024 a late venue result for the old term never shows, and the new term reports venue_count 0', async () => {
    const gateA = mockSlowOldTerm();
    renderModal();
    typeTerm('aaa');
    await waitFor(() => expect(venueRequests).toHaveLength(1));

    typeTerm('bbb');
    await waitFor(() => expect(searchEvents()).toHaveLength(1));
    gateA.resolve();
    await settle();

    expect(screen.queryByText('OLD-TERM-VENUE')).toBeNull();
    expect(searchEvents()[0][2]).toEqual(
      expect.objectContaining({ search_term: 'bbb', venue_count: 0 })
    );
  });

  it('TC-025 no search event is ever sent for the old term', async () => {
    const gateA = mockSlowOldTerm();
    renderModal();
    typeTerm('aaa');
    await waitFor(() => expect(venueRequests).toHaveLength(1));
    typeTerm('bbb');
    await waitFor(() => expect(searchEvents()).toHaveLength(1));
    gateA.resolve();
    await settle();

    const terms = searchEvents().map((c) => (c[2] as Record<string, unknown>).search_term);
    expect(terms).toEqual(['bbb']);
  });
});

describe('R8 click events', () => {
  it('TC-026 click_venue_detail carries placement, 1-based position, entry point and content id', async () => {
    mockPathname = '/map/some-artist';
    mockApi({
      venues: () =>
        json(
          venuesBody(
            [1, 2, 3].map((i) => venueFixture(`v${i}`, `VENUE-${i}`, `區域${i}`)),
            3
          )
        ),
    });
    renderModal({ entryPoint: 'header' });
    typeTerm('venue');

    await userEvent.click(await screen.findByRole('link', { name: /VENUE-2/ }));

    expect(sendGAEvent).toHaveBeenCalledWith('event', 'click_venue_detail', {
      event_page: '/map/some-artist',
      user_id: 'user-1',
      placement: 'search_modal',
      content_id: 'venue_v2',
      venue_region: '區域2',
      list_position: 2,
      entry_point: 'header',
    });
  });

  it('TC-027 click_venue_list_cta carries placement search_modal and event_page', async () => {
    mockPathname = '/venues';
    mockApi({
      venues: () =>
        json(
          venuesBody(
            [1, 2, 3].map((i) => venueFixture(`v${i}`, `VENUE-${i}`)),
            9
          )
        ),
    });
    renderModal();
    typeTerm('venue');

    await userEvent.click(await screen.findByRole('link', { name: '查看全部 9 個場地' }));

    expect(sendGAEvent).toHaveBeenCalledWith(
      'event',
      'click_venue_list_cta',
      expect.objectContaining({ placement: 'search_modal', event_page: '/venues' })
    );
  });
});

describe('R10 total from pagination', () => {
  it('TC-028 requests limit=3 with the search term and reads N from pagination.total', async () => {
    mockApi({
      venues: () =>
        json(
          venuesBody(
            [1, 2, 3].map((i) => venueFixture(`v${i}`, `VENUE-${i}`)),
            12
          )
        ),
    });
    renderModal();
    typeTerm('lumi lab');

    expect(await screen.findByRole('link', { name: '查看全部 12 個場地' })).toBeTruthy();
    expect(venueRequests[0].searchParams.get('limit')).toBe('3');
    expect(venueRequests[0].searchParams.get('search')).toBe('lumi lab');
  });

  it('TC-029 exactly 3 venues with total 3 shows no 查看全部', async () => {
    mockApi({
      venues: () =>
        json(
          venuesBody(
            [1, 2, 3].map((i) => venueFixture(`v${i}`, `VENUE-${i}`)),
            3
          )
        ),
    });
    renderModal();
    typeTerm('venue');

    await screen.findByRole('link', { name: /VENUE-1/ });
    expect(screen.queryByText(/查看全部/)).toBeNull();
  });
});

describe('R11 view-all navigation', () => {
  it.each([
    { term: 'lumi lab', encoded: 'lumi%20lab' },
    { term: 'a&b', encoded: 'a%26b' },
    { term: '邊境', encoded: '%E9%82%8A%E5%A2%83' },
  ])(
    'TC-030 closes the modal and goes to /venues?q=$encoded for "$term"',
    async ({ term, encoded }) => {
      mockApi({
        venues: () =>
          json(
            venuesBody(
              [1, 2, 3].map((i) => venueFixture(`v${i}`, `VENUE-${i}`)),
              8
            )
          ),
      });
      const onClose = vi.fn();
      renderModal({ onClose });
      typeTerm(term);

      const link = await screen.findByRole('link', { name: '查看全部 8 個場地' });
      expect(link.getAttribute('href')).toBe(`/venues?q=${encoded}`);
      await userEvent.click(link);

      expect(onClose).toHaveBeenCalledTimes(1);
      expect(push).toHaveBeenCalledWith(`/venues?q=${encoded}`);
    }
  );

  it('TC-031 still calls onClose when the pathname is already /venues', async () => {
    mockPathname = '/venues';
    mockApi({
      venues: () =>
        json(
          venuesBody(
            [1, 2, 3].map((i) => venueFixture(`v${i}`, `VENUE-${i}`)),
            8
          )
        ),
    });
    const onClose = vi.fn();
    renderModal({ onClose });
    typeTerm('venue');

    await userEvent.click(await screen.findByRole('link', { name: '查看全部 8 個場地' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('R9 keyboard', () => {
  it('TC-032 Tab order is close, artist, venues, 查看全部, CTA; Enter on a venue card navigates', async () => {
    mockApi({
      artists: () => json([rawArtist('a1', 'A-ONE')]),
      venues: () =>
        json(
          venuesBody(
            [1, 2, 3].map((i) => venueFixture(`v${i}`, `VENUE-${i}`)),
            8
          )
        ),
    });
    renderModal();
    typeTerm('venue');
    await screen.findByRole('link', { name: '查看全部 8 個場地' });

    const user = userEvent.setup();
    input().focus();
    const order: string[] = [];
    for (let i = 0; i < 7; i++) {
      await user.tab();
      const el = document.activeElement as HTMLElement;
      order.push(el.getAttribute('aria-label') ?? el.textContent ?? '');
    }
    expect(order[0]).toBe('關閉搜尋');
    expect(order[1]).toBe('A-ONE');
    expect(order[2]).toContain('VENUE-1');
    expect(order[3]).toContain('VENUE-2');
    expect(order[4]).toContain('VENUE-3');
    expect(order[5]).toBe('查看全部 8 個場地');
    expect(order[6]).toContain('點擊前往新增');

    const firstCard = screen.getByRole('link', { name: /VENUE-1/ });
    firstCard.focus();
    await user.keyboard('{Enter}');
    expect(push).toHaveBeenCalledWith('/venues/v1');
    expect(within(firstCard).getByText('VENUE-1')).toBeTruthy();
  });
});

describe('leaving before the venue lookup returns', () => {
  it('TC-036 clicking an artist card sends search once with venue_count -1', async () => {
    const venueGate = deferred();
    mockApi({
      artists: () => json([rawArtist('a1', 'A-ONE')]),
      venues: async () => {
        await venueGate.promise;
        return json(venuesBody([venueFixture('v1', 'LUMI LAB')]));
      },
    });
    const onClose = vi.fn();
    renderModal({ onClose });
    typeTerm('lumi');

    await userEvent.click(await screen.findByRole('button', { name: 'A-ONE' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(searchEvents()).toHaveLength(1);
    expect(searchEvents()[0][2]).toEqual(
      expect.objectContaining({ search_term: 'lumi', result_count: 1, venue_count: -1 })
    );

    venueGate.resolve();
    await settle();
    expect(searchEvents()).toHaveLength(1);
  });

  it('TC-037 changing the term before the venues return still sends nothing for the old term', async () => {
    const gateA = deferred();
    mockApi({
      artists: () => json([rawArtist('a1', 'A-ONE')]),
      venues: async (url) => {
        if (url.searchParams.get('search') === 'aaa') await gateA.promise;
        return json(venuesBody([]));
      },
    });
    renderModal();
    typeTerm('aaa');
    await screen.findByText('A-ONE');
    typeTerm('bbb');
    await waitFor(() => expect(searchEvents()).toHaveLength(1));

    const terms = searchEvents().map((c) => (c[2] as Record<string, unknown>).search_term);
    expect(terms).toEqual(['bbb']);
  });
});

describe('background refetch of cached venues', () => {
  async function showCachedVenue(mode: { current: 'ok' | 'slow' | 'fail' }, gate: Deferred) {
    mockApi({
      venues: async () => {
        if (mode.current === 'fail') return fail();
        if (mode.current === 'slow') await gate.promise;
        return json(venuesBody([venueFixture('v1', 'LUMI LAB')]));
      },
    });
    const { client } = renderModal();
    typeTerm('lumi lab');
    await screen.findByRole('link', { name: /LUMI LAB/ });
    return client;
  }

  it('TC-038 zero artists: cached venues stay visible while they refetch, no 搜尋中', async () => {
    const mode = { current: 'ok' as 'ok' | 'slow' | 'fail' };
    const client = await showCachedVenue(mode, deferred());

    mode.current = 'slow';
    await act(async () => {
      void client.invalidateQueries({ queryKey: ['venue-search', 'lumi lab'] });
    });
    await waitFor(() => expect(venueRequests).toHaveLength(2));

    expect(screen.getByRole('link', { name: /LUMI LAB/ })).toBeTruthy();
    expect(screen.queryByText('搜尋中...')).toBeNull();
  });

  it('TC-039 a failed background refetch keeps the venues already shown', async () => {
    const mode = { current: 'ok' as 'ok' | 'slow' | 'fail' };
    const client = await showCachedVenue(mode, deferred());

    mode.current = 'fail';
    await act(async () => {
      void client.invalidateQueries({ queryKey: ['venue-search', 'lumi lab'] });
    });
    await waitFor(() => expect(venueRequests).toHaveLength(2));
    await settle();

    expect(screen.getByRole('link', { name: /LUMI LAB/ })).toBeTruthy();
    expect(screen.queryByText('找不到符合的結果')).toBeNull();
  });
});

describe('old term while the new one is still debouncing', () => {
  function mockSlowOldTermWithRealDebounce() {
    debounceMode.real = true;
    const gateA = deferred();
    mockApi({
      artists: () => json([rawArtist('a1', 'A-ONE')]),
      venues: async (url) => {
        if (url.searchParams.get('search') === 'aaa') await gateA.promise;
        return json(venuesBody([]));
      },
    });
    return gateA;
  }

  it('TC-040 a venue result landing during the new term debounce does not send the old term', async () => {
    const gateA = mockSlowOldTermWithRealDebounce();
    renderModal();
    typeTerm('aaa');
    await waitFor(() => expect(venueRequests).toHaveLength(1), { timeout: 3000 });
    await screen.findByText('A-ONE');

    typeTerm('bbb'); // debounce still pending: searchTerm is still "aaa"
    gateA.resolve();
    await settle();
    expect(searchEvents()).toHaveLength(0);

    await waitFor(() => expect(searchEvents()).toHaveLength(1), { timeout: 3000 });
    expect((searchEvents()[0][2] as Record<string, unknown>).search_term).toBe('bbb');
  });

  it.each([
    ['the close button', () => userEvent.click(screen.getByRole('button', { name: '關閉搜尋' }))],
    ['Escape', () => userEvent.keyboard('{Escape}')],
  ])(
    'TC-041 closing via %s during the new term debounce does not flush the old term',
    async (_, close) => {
      mockSlowOldTermWithRealDebounce();
      const onClose = vi.fn();
      renderModal({ onClose });
      typeTerm('aaa');
      await waitFor(() => expect(venueRequests).toHaveLength(1), { timeout: 3000 });
      await screen.findByText('A-ONE');

      typeTerm('bbb');
      await close();
      expect(onClose).toHaveBeenCalled();
      expect(searchEvents()).toHaveLength(0);
    }
  );
});

describe('middle click', () => {
  it('TC-042 middle-clicking a venue card or 查看全部 sends the GA event without navigating', async () => {
    mockApi({
      venues: () =>
        json(
          venuesBody(
            [1, 2, 3].map((i) => venueFixture(`v${i}`, `VENUE-${i}`)),
            9
          )
        ),
    });
    const onClose = vi.fn();
    renderModal({ onClose });
    typeTerm('venue');

    fireEvent(
      await screen.findByRole('link', { name: /VENUE-2/ }),
      new MouseEvent('auxclick', { bubbles: true, button: 1 })
    );
    fireEvent(
      screen.getByRole('link', { name: '查看全部 9 個場地' }),
      new MouseEvent('auxclick', { bubbles: true, button: 1 })
    );

    expect(sendGAEvent).toHaveBeenCalledWith(
      'event',
      'click_venue_detail',
      expect.objectContaining({ content_id: 'venue_v2', list_position: 2 })
    );
    expect(sendGAEvent).toHaveBeenCalledWith(
      'event',
      'click_venue_list_cta',
      expect.objectContaining({ placement: 'search_modal' })
    );
    expect(push).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});
