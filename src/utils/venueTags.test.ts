import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { VenueTag } from '@/types';
import { venueTagDictionaryFixture as dictionary } from '@/test/venueTagDictionary.fixture';
import {
  NO_DECORATE_CONDITION_TEXT,
  buildVenueConditionText,
  buildVenueFacilityRows,
  buildVenueUsageRows,
  formatConditionUntil,
  formatTagDate,
  getVenueCardTags,
  getVisibleVenueTags,
  pickCardTags,
  toCardTagsParam,
} from './venueTags';

const TODAY = '2026-10-15';
const t = (...slugs: string[]): VenueTag[] => slugs.map((slug) => ({ slug }));
// Builders expect pre-filtered tags, so every input goes through the same filter the page uses
const visible = (tags: VenueTag[]) => getVisibleVenueTags(tags, dictionary, TODAY);
const usageRows = (tags: VenueTag[]) => buildVenueUsageRows(visible(tags), TODAY);
const conditionText = (tags: VenueTag[]) => buildVenueConditionText(visible(tags), TODAY);
const facilityRows = (tags: VenueTag[]) => buildVenueFacilityRows(visible(tags), dictionary);

// Ordinary tags that can reach the card (exhibition_space / multi_space live in the store-type cell)
const ALL_CARD_RANKED = t(
  'free_venue',
  'no_min_guarantee',
  'goods_distribution',
  'early_setup',
  'beginner_friendly',
  'parcel_receiving',
  'custom_menu',
  'private_booking'
);
const slugsOf = (tags: VenueTag[]) =>
  pickCardTags(visible(tags), dictionary).map((tag) => tag.slug);
const cardLabels = (tags: VenueTag[]) =>
  getVenueCardTags(tags, dictionary, TODAY).map((i) => i.label);

describe('TC-013 卡片挑標籤 pickCardTags', () => {
  it.each([
    {
      name: '全部可上卡的一般標籤 → 代發、免場地費、可提前佈展',
      tags: ALL_CARD_RANKED,
      expected: ['goods_distribution', 'free_venue', 'early_setup'],
    },
    {
      name: '只有不上卡片的標籤 → []',
      tags: t('needs_guarantee', 'venue_fee', 'deposit', 'can_decorate'),
      expected: [],
    },
    {
      name: '再加外帶為主 → 只有店型格',
      tags: t('needs_guarantee', 'venue_fee', 'deposit', 'can_decorate', 'takeaway_shop'),
      expected: ['store_type'],
    },
    {
      name: '只有外帶為主與展覽空間 → 一個店型格',
      tags: t('takeaway_shop', 'exhibition_space'),
      expected: ['store_type'],
    },
    {
      name: '輸入順序打亂 → 結果仍照 cardRank',
      tags: [...ALL_CARD_RANKED].reverse(),
      expected: ['goods_distribution', 'free_venue', 'early_setup'],
    },
    {
      name: '有店型時 → 店型格＋前 2 個',
      tags: [...t('exhibition_space'), ...ALL_CARD_RANKED],
      expected: ['store_type', 'goods_distribution', 'free_venue'],
    },
  ])('$name', ({ tags, expected }) => {
    expect(slugsOf(tags)).toEqual(expected);
  });
});

describe('venue-space-type 卡片店型格', () => {
  it('ST-004 順序是咖啡廳→酒吧→展覽，不是字典 order；名稱用字典 label、「・」串接、在第一格', () => {
    const items = getVenueCardTags(
      [...t('exhibition_space', 'bar', 'cafe'), ...t('goods_distribution')],
      dictionary,
      TODAY
    );
    expect(items[0].label).toBe('咖啡廳・酒吧/餐酒館・展覽空間');
    expect(items.map((i) => i.label)).toEqual(['咖啡廳・酒吧/餐酒館・展覽空間', '應援物代發']);
  });

  it('ST-005 五種全勾：固定順序，店型只佔 1 格', () => {
    const items = getVenueCardTags(
      t('takeaway_shop', 'multi_space', 'exhibition_space', 'bar', 'cafe'),
      dictionary,
      TODAY
    );
    expect(items).toHaveLength(1);
    expect(items[0].label).toBe('咖啡廳・酒吧/餐酒館・展覽空間・多功能空間・外帶為主');
  });

  it('ST-006 展覽空間＋4 個一般標籤 → 共 3 格：店型格＋cardRank 最前 2 個', () => {
    const labels = cardLabels(
      t('exhibition_space', 'goods_distribution', 'free_venue', 'early_setup', 'beginner_friendly')
    );
    expect(labels).toEqual(['展覽空間', '應援物代發', '免場地費']);
  });

  it('ST-007 (a) 有店型格但沒有一般標籤 → 只有 1 格；(b) 沒有店型格 → 取 3 個', () => {
    expect(cardLabels(t('exhibition_space', 'needs_guarantee'))).toEqual(['展覽空間']);
    expect(
      cardLabels(t('goods_distribution', 'free_venue', 'early_setup', 'beginner_friendly'))
    ).toHaveLength(3);
  });

  it('ST-008 展覽、多功能只出現在店型格內，不重複當一般標籤', () => {
    const items = getVenueCardTags(
      t('exhibition_space', 'multi_space', 'goods_distribution', 'free_venue', 'early_setup'),
      dictionary,
      TODAY
    );
    expect(items.map((i) => i.label)).toEqual(['展覽空間・多功能空間', '應援物代發', '免場地費']);
    const rest = items.slice(1).map((i) => i.label);
    expect(rest.some((l) => l.includes('展覽空間') || l.includes('多功能空間'))).toBe(false);
    const flat = items.flatMap((i) => i.slugs ?? [i.slug]);
    expect(new Set(flat).size).toBe(flat.length);
  });

  it('ST-009 只有 cafe 或沒有空間類型 → 沒有店型格，照 cardRank 取 3 個', () => {
    const ordinary = t('goods_distribution', 'free_venue', 'early_setup', 'beginner_friendly');
    const expected = ['應援物代發', '免場地費', '可提前佈展'];
    expect(cardLabels([...t('cafe'), ...ordinary])).toEqual(expected);
    expect(cardLabels(ordinary)).toEqual(expected);
  });

  it('ST-010 只有 takeaway_shop + can_decorate → 店型格「外帶為主」、標題「辦生日應援」', () => {
    const tags = t('takeaway_shop', 'can_decorate');
    expect(cardLabels(tags)).toEqual(['外帶為主']);
    expect(usageRows(tags).find((r) => r.key === 'decorate')?.title).toBe('辦生日應援');
  });

  it('ST-012 card_tags：店型格展開成 slug 放最前面，保持固定順序', () => {
    const items = getVenueCardTags(
      t('multi_space', 'exhibition_space', 'goods_distribution', 'free_venue'),
      dictionary,
      TODAY
    );
    expect(toCardTagsParam(items, dictionary)).toBe(
      'exhibition_space,multi_space,goods_distribution,free_venue'
    );
  });

  it('ST-013 card_tags：(a) 純咖啡廳不送 cafe；(b) cafe + exhibition_space 以 cafe,exhibition_space 開頭', () => {
    const ordinary = t('goods_distribution');
    const a = toCardTagsParam(
      getVenueCardTags([...t('cafe'), ...ordinary], dictionary, TODAY),
      dictionary
    );
    expect(a).toBe('goods_distribution');
    expect(a.split(',')).not.toContain('cafe');
    const b = toCardTagsParam(
      getVenueCardTags([...t('cafe', 'exhibition_space'), ...ordinary], dictionary, TODAY),
      dictionary
    );
    expect(b.startsWith('cafe,exhibition_space')).toBe(true);
  });

  it('ST-014 字典 null → getVenueCardTags 是 []、card_tags 是 dict_error', () => {
    const items = getVenueCardTags(t('exhibition_space', 'cafe'), null, TODAY);
    expect(items).toEqual([]);
    expect(toCardTagsParam(items, null)).toBe('dict_error');
  });
});

describe('TC-014 三行用途 buildVenueUsageRows', () => {
  it.each([
    {
      name: '只有代發 → 發放行「店家可以代發」',
      tags: t('goods_distribution'),
      expected: [{ key: 'distribution', title: '發放應援物', description: '店家可以代發' }],
    },
    {
      name: '代發＋代收 → 補一句也可以代收',
      tags: t('goods_distribution', 'parcel_receiving'),
      expected: [
        {
          key: 'distribution',
          title: '發放應援物',
          description: '店家可以代發，也可以代收應援物',
        },
      ],
    },
    { name: '只有代收 → 沒有發放行', tags: t('parcel_receiving'), expected: [] },
    {
      name: 'can_decorate + cafe → 辦生咖行',
      tags: t('can_decorate', 'cafe'),
      expected: [{ key: 'decorate', title: '辦生咖' }],
    },
    {
      name: 'private_booking → 包場行只有標題',
      tags: t('private_booking'),
      expected: [{ key: 'privateBooking', title: '包場', description: null }],
    },
  ])('$name', ({ tags, expected }) => {
    const rows = usageRows(tags);
    expect(rows).toHaveLength(expected.length);
    expected.forEach((row, i) => expect(rows[i]).toMatchObject(row));
  });

  it('三行都有時順序固定為發放 → 佈置 → 包場（不受輸入順序影響）', () => {
    const rows = usageRows(t('private_booking', 'can_decorate', 'goods_distribution'));
    expect(rows.map((r) => r.key)).toEqual(['distribution', 'decorate', 'privateBooking']);
  });
});

describe('venue-space-type 佈置行標題', () => {
  const decorateRow = (spaces: string[], extra: string[] = []) =>
    usageRows(t('can_decorate', ...spaces, ...extra)).find((r) => r.key === 'decorate');

  it.each([
    { spaces: ['cafe', 'exhibition_space'], title: '辦生咖、展覽' },
    { spaces: ['bar', 'exhibition_space'], title: '辦生咖、展覽' },
    { spaces: ['cafe'], title: '辦生咖' },
    { spaces: ['cafe', 'bar'], title: '辦生咖' },
    { spaces: ['cafe', 'multi_space'], title: '辦生咖' },
    { spaces: ['bar'], title: '辦生咖' },
    { spaces: ['multi_space'], title: '辦生日應援' },
    { spaces: ['takeaway_shop'], title: '辦生日應援' },
    { spaces: ['exhibition_space', 'multi_space'], title: '辦生日應援' },
    { spaces: ['exhibition_space'], title: '辦生日應援' },
    { spaces: [], title: '辦生日應援' },
  ])('ST-001 $spaces → $title，條件文字不變', ({ spaces, title }) => {
    const row = decorateRow(spaces, ['free_venue']);
    expect(row?.title).toBe(title);
    expect(row?.description).toBe('免場地費');
  });

  it('ST-002 字典不認得 cafe 時，標題只看可見標籤', () => {
    const noCafe = {
      ...dictionary,
      tags: dictionary.tags.filter((d) => d.slug !== 'cafe'),
    };
    const tags = getVisibleVenueTags(t('can_decorate', 'cafe', 'exhibition_space'), noCafe, TODAY);
    const row = buildVenueUsageRows(tags, TODAY).find((r) => r.key === 'decorate');
    expect(row?.title).toBe('辦生日應援');
  });

  it('ST-019 沒有 can_decorate 時不補佈置行', () => {
    const rows = usageRows(t('exhibition_space', 'goods_distribution'));
    expect(rows.some((r) => r.key === 'decorate')).toBe(false);
  });
});

describe('TC-015 條件文字 buildVenueConditionText', () => {
  it.each<{ name: string; tags: VenueTag[]; expected: string | null }>([
    {
      name: '七個來源全有（不含需場地費）',
      tags: [
        { slug: 'free_venue', limited: true, until: '2026-12-31' },
        ...t('needs_guarantee', 'deposit', 'no_min_guarantee', 'early_setup', 'display_fixtures'),
      ],
      expected:
        '2026/12/31 前免場地費・需達保底・需押金（活動後退還）・沒有杯數門檻・可提前佈展・有佈置設備',
    },
    {
      name: '免場地費限期無日期',
      tags: [{ slug: 'free_venue', limited: true }],
      expected: '限期免場地費',
    },
    { name: '免場地費不限期', tags: t('free_venue'), expected: '免場地費' },
    { name: '只有需場地費', tags: t('venue_fee'), expected: '需場地費' },
    {
      name: '免場地費（不限期）＋需場地費',
      tags: t('free_venue', 'venue_fee'),
      expected: '依方案免場地費或需場地費',
    },
    {
      name: '免場地費（至 2026-12-31）＋需場地費（決定 #7）',
      tags: [{ slug: 'free_venue', limited: true, until: '2026-12-31' }, ...t('venue_fee')],
      expected: '依方案免場地費（至 12/31）或需場地費',
    },
    {
      name: '合併句接在其他條件前面',
      tags: [...t('venue_fee', 'needs_guarantee', 'free_venue')],
      expected: '依方案免場地費或需場地費・需達保底',
    },
    {
      name: '免場地費 until 當天仍算',
      tags: [{ slug: 'free_venue', limited: true, until: '2026-10-15' }],
      expected: '2026/10/15 前免場地費',
    },
    {
      name: '免場地費 until 已過 → 不算進條件；全空回 null',
      tags: [{ slug: 'free_venue', limited: true, until: '2026-10-14' }, ...t('can_decorate')],
      expected: null,
    },
    {
      name: '非條件來源的標籤不進條件',
      tags: t('goods_distribution', 'cafe', 'projector', 'can_decorate'),
      expected: null,
    },
  ])('$name', ({ tags, expected }) => {
    expect(conditionText(tags)).toBe(expected);
  });

  it('條件全空時，佈置行改寫「佈置條件可詢問店家」', () => {
    const [row] = usageRows([
      { slug: 'free_venue', limited: true, until: '2026-10-14' },
      ...t('can_decorate'),
    ]);
    expect(NO_DECORATE_CONDITION_TEXT).toBe('佈置條件可詢問店家');
    expect(row).toMatchObject({
      key: 'decorate',
      description: NO_DECORATE_CONDITION_TEXT,
    });
  });

  it('有條件時佈置行帶條件文字', () => {
    const [row] = usageRows(t('can_decorate', 'needs_guarantee'));
    expect(row).toMatchObject({ description: '需達保底' });
  });

  it('輸出只由固定字串與日期組成（沒有金額、不吃 equipmentNote）', () => {
    const all = [
      { slug: 'free_venue', limited: true as const, until: '2026-12-31' },
      ...dictionary.tags.filter((d) => d.slug !== 'free_venue').map((d) => ({ slug: d.slug })),
    ];
    const text = conditionText(all) ?? '';
    expect(text).not.toMatch(/\$|元|NT/);
    expect(text).toBe(
      '依方案免場地費（至 12/31）或需場地費・需達保底・需押金（活動後退還）・沒有杯數門檻・可提前佈展・有佈置設備'
    );
  });
});

describe('TC-016 「價格、服務、交通與空間」分列 buildVenueFacilityRows', () => {
  const allSlugs = dictionary.tags.map((d) => d.slug);

  it('五列依序為價格、服務、交通、空間類型、設備，標籤照字典順序；價格列只有免場地費', () => {
    const rows = facilityRows(t(...allSlugs.slice().reverse()));
    expect(rows.map((r) => r.label)).toEqual(['價格', '服務', '交通', '空間類型', '設備']);
    expect(rows[0]).toEqual({
      key: 'price',
      label: '價格',
      tags: [{ slug: 'free_venue', label: '免場地費' }],
    });
    expect(rows[1].tags.map((x) => x.label)).toEqual(['可提前佈展', '新手友善', '客製餐點']);
    expect(rows[2].tags.map((x) => x.label)).toEqual(['近捷運', '近火車站']);
    expect(rows[3].tags.map((x) => x.label)).toEqual([
      '咖啡廳',
      '展覽空間',
      '酒吧/餐酒館',
      '多功能空間',
      '外帶為主',
    ]);
    expect(rows[4].tags.map((x) => x.label)).toEqual(['投影/螢幕', '可播放音樂', '佈置設備']);
  });

  describe('TC-015 價格列', () => {
    it.each([
      {
        name: 'a：free_venue 不限期 + 服務標籤 → 價格列在服務上面',
        tags: t('free_venue', 'beginner_friendly'),
        labels: ['價格', '服務'],
        price: ['免場地費'],
      },
      {
        name: 'e：限期 free_venue + 其他價格類 → 價格列只有免場地費、不帶日期',
        tags: [
          { slug: 'free_venue', limited: true as const, until: '2026-12-31' },
          { slug: 'venue_fee' },
          { slug: 'can_decorate' },
          { slug: 'beginner_friendly' },
        ],
        labels: ['價格', '服務'],
        price: ['免場地費'],
      },
      {
        name: 'b：沒有 free_venue → 沒有價格列',
        tags: t('cafe'),
        labels: ['空間類型'],
        price: undefined,
      },
      {
        name: 'c：free_venue 已過期（過濾後拿掉）→ 沒有價格列',
        tags: [{ slug: 'free_venue', until: '2026-10-14' }, { slug: 'cafe' }],
        labels: ['空間類型'],
        price: undefined,
      },
      {
        name: 'd：只有其他價格類標籤 → 沒有價格列，也不出現在這一區',
        tags: t('venue_fee', 'needs_guarantee', 'deposit', 'no_min_guarantee'),
        labels: [],
        price: undefined,
      },
    ])('$name', ({ tags, labels, price }) => {
      const rows = facilityRows(tags);
      expect(rows.map((r) => r.label)).toEqual(labels);
      expect(rows.find((r) => r.key === 'price')?.tags.map((x) => x.label)).toEqual(price);
    });
  });

  it('有代收但沒有代發時，代收放服務列', () => {
    const rows = facilityRows(t('parcel_receiving', 'beginner_friendly'));
    expect(rows).toEqual([
      {
        key: 'service',
        label: '服務',
        tags: [
          { slug: 'beginner_friendly', label: '新手友善' },
          { slug: 'parcel_receiving', label: '應援物代收' },
        ],
      },
    ]);
  });

  it('代發和代收都有時，代收不在服務列；用途行的代發、包場、可佈置不在這一區，價格類只留免場地費', () => {
    const rows = facilityRows(
      t('goods_distribution', 'parcel_receiving', 'private_booking', 'can_decorate', 'free_venue')
    );
    expect(rows).toEqual([
      { key: 'price', label: '價格', tags: [{ slug: 'free_venue', label: '免場地費' }] },
    ]);
  });

  it('外帶為主在空間類型列；沒有標籤的列不顯示', () => {
    const rows = facilityRows(t('takeaway_shop'));
    expect(rows).toEqual([
      { key: 'space', label: '空間類型', tags: [{ slug: 'takeaway_shop', label: '外帶為主' }] },
    ]);
  });

  it('字典沒有的 slug 不顯示', () => {
    expect(facilityRows(t('unknown_tag'))).toEqual([]);
  });

  it('卡片上能出現的一般標籤與店型格的 5 種空間類型，在用途行或這一區至少出現一次', () => {
    const tags = t(...allSlugs);
    const usageText = usageRows(tags)
      .map((r) => `${r.title} ${r.description ?? ''}`)
      .join(' ');
    const facilitySlugs = facilityRows(tags).flatMap((r) => r.tags.map((x) => x.slug));
    // Usage rows describe these with UX copy instead of the dictionary label
    const usageCopy: Record<string, string> = {
      goods_distribution: '店家可以代發',
      parcel_receiving: '也可以代收應援物',
      free_venue: '免場地費',
      no_min_guarantee: '沒有杯數門檻',
      private_booking: '包場',
    };
    const storeSlugs = ['cafe', 'bar', 'exhibition_space', 'multi_space', 'takeaway_shop'];
    const cardSlugs = dictionary.tags
      .filter((d) => d.cardRank && !storeSlugs.includes(d.slug))
      .map((d) => d.slug);
    expect(cardSlugs).toHaveLength(8);
    for (const slug of [...cardSlugs, ...storeSlugs]) {
      const inUsage = usageCopy[slug] ? usageText.includes(usageCopy[slug]) : false;
      expect(inUsage || facilitySlugs.includes(slug), slug).toBe(true);
    }
  });
});

describe('builder 只吃 getVisibleVenueTags 的結果（型別保證）', () => {
  it('直接傳原始 VenueTag[] 會編譯失敗', () => {
    const raw: VenueTag[] = t('goods_distribution');
    // @ts-expect-error raw tags must go through getVisibleVenueTags first
    buildVenueUsageRows(raw, TODAY);
    // @ts-expect-error raw tags must go through getVisibleVenueTags first
    buildVenueConditionText(raw, TODAY);
    // @ts-expect-error raw tags must go through getVisibleVenueTags first
    buildVenueFacilityRows(raw, dictionary);
    expect(buildVenueUsageRows(visible(raw), TODAY)).toHaveLength(1);
  });
});

describe('getVisibleVenueTags（字典三種情況、過期）', () => {
  it('字典載入失敗（null）→ 當成沒有標籤', () => {
    expect(getVisibleVenueTags(t('goods_distribution'), null, TODAY)).toEqual([]);
  });

  it('標籤全部對不到字典 → 當成沒有標籤', () => {
    expect(getVisibleVenueTags(t('foo', 'baz'), dictionary, TODAY)).toEqual([]);
  });

  it('保留字典有的、until 未過的；欄位不存在當成空陣列', () => {
    const tags: VenueTag[] = [
      { slug: 'free_venue', limited: true, until: '2026-10-14' },
      { slug: 'cafe' },
      { slug: 'unknown' },
      { slug: 'deposit', limited: true },
    ];
    expect(getVisibleVenueTags(tags, dictionary, TODAY)).toEqual([
      { slug: 'cafe' },
      { slug: 'deposit', limited: true },
    ]);
    expect(getVisibleVenueTags(undefined, dictionary, TODAY)).toEqual([]);
  });
});

const ORIGINAL_TZ = process.env.TZ;

describe.each(['America/Los_Angeles', 'UTC'])('TC-032 日期 formatter（TZ=%s）', (tz) => {
  beforeAll(() => {
    process.env.TZ = tz;
  });
  afterAll(() => {
    process.env.TZ = ORIGINAL_TZ;
  });

  it('時區真的切換了（避免測試假通過）', () => {
    const offset = new Date(2026, 0, 1).getTimezoneOffset();
    expect(offset).toBe(tz === 'UTC' ? 0 : 480);
  });

  it.each([
    ['2026-10-15', '2026/10/15'],
    ['2026-01-05', '2026/1/5'],
    ['2026-12-31', '2026/12/31'],
  ])('資料更新日期 %s → %s', (input, expected) => {
    expect(formatTagDate(input)).toBe(expected);
  });

  it('條件文字日期：「2026/12/31 前」與合併句的「（至 12/31）」', () => {
    expect(conditionText([{ slug: 'free_venue', limited: true, until: '2026-12-31' }])).toBe(
      '2026/12/31 前免場地費'
    );
    expect(formatConditionUntil('2026-12-31', TODAY)).toBe('12/31');
    expect(formatConditionUntil('2027-01-31', TODAY)).toBe('2027/1/31');
  });
});

describe('TC-144 交通列換成清單 buildVenueFacilityRows(tags, dictionary, transitLines)', () => {
  const lines = ['公車 復興新和街口・步行 3 分鐘', '捷運 中山站・步行 5 分鐘', '台中火車站'];

  it('a：有清單 → 交通列只放清單、照原順序，不出現近捷運、近火車站標籤；其他列照舊', () => {
    const rows = buildVenueFacilityRows(
      visible(t('near_mrt', 'near_train', 'cafe')),
      dictionary,
      lines
    );
    expect(rows).toEqual([
      { key: 'transport', label: '交通', tags: [], lines },
      { key: 'space', label: '空間類型', tags: [{ slug: 'cafe', label: '咖啡廳' }] },
    ]);
  });

  it('b：沒有清單（[]）→ 交通列照舊顯示標籤', () => {
    const rows = buildVenueFacilityRows(visible(t('near_mrt')), dictionary, []);
    expect(rows).toEqual([
      { key: 'transport', label: '交通', tags: [{ slug: 'near_mrt', label: '近捷運' }] },
    ]);
  });

  it('c：字典載入失敗（null）或完全沒有標籤 → 仍有交通列的清單，標題退回「交通」', () => {
    expect(buildVenueFacilityRows([], null, lines)).toEqual([
      { key: 'transport', label: '交通', tags: [], lines },
    ]);
    expect(buildVenueFacilityRows(visible([]), dictionary, lines)).toEqual([
      { key: 'transport', label: '交通', tags: [], lines },
    ]);
  });

  it('字典 null、也沒有清單 → 沒有任何列', () => {
    expect(buildVenueFacilityRows([], null)).toEqual([]);
  });
});

describe('getVenueCardTags / toCardTagsParam（卡片標籤列與 card_tags）', () => {
  it('依 cardRank 取前 3 個，label 取字典文字；限期也只寫標籤名，期限看詳情頁', () => {
    const tags: VenueTag[] = [
      { slug: 'free_venue', limited: true, until: '2026-12-31' },
      { slug: 'goods_distribution' },
      { slug: 'needs_guarantee' },
      { slug: 'early_setup' },
      { slug: 'beginner_friendly' },
    ];
    const items = getVenueCardTags(tags, dictionary, TODAY);
    expect(items).toEqual([
      { slug: 'goods_distribution', label: '應援物代發' },
      { slug: 'free_venue', label: '免場地費' },
      { slug: 'early_setup', label: '可提前佈展' },
    ]);
    expect(toCardTagsParam(items, dictionary)).toBe('goods_distribution,free_venue,early_setup');
  });

  it('過期標籤先排除再取', () => {
    const items = getVenueCardTags(
      [{ slug: 'free_venue', limited: true, until: '2026-10-14' }, { slug: 'early_setup' }],
      dictionary,
      TODAY
    );
    expect(items.map((i) => i.slug)).toEqual(['early_setup']);
  });

  it('沒有標籤或 tags 缺值 → []，card_tags 是空字串（字典成功）', () => {
    expect(getVenueCardTags(undefined, dictionary, TODAY)).toEqual([]);
    expect(getVenueCardTags([], dictionary, TODAY)).toEqual([]);
    expect(toCardTagsParam([], dictionary)).toBe('');
  });

  it('字典失敗（null）→ 沒有標籤列，card_tags 是 dict_error，跟「沒標籤」分開', () => {
    const items = getVenueCardTags([{ slug: 'free_venue' }], null, TODAY);
    expect(items).toEqual([]);
    expect(toCardTagsParam(items, null)).toBe('dict_error');
  });
});
