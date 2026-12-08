import { describe, expect, it } from 'vitest';
import {
  deriveVenueRegions,
  parseVenueCapacity,
  parseVenuePage,
  parseVenueRegion,
  parseVenueSort,
  regionFromCity,
  canPermanentlyDeleteVenue,
  regionToSlug,
} from './venues';

describe('deriveVenueRegions', () => {
  it('依 REGIONS 的北到南順序回傳唯一地區，並在最前面加上「全部」', () => {
    const venues = [{ region: '高雄' }, { region: '台北' }, { region: '台北' }, { region: '台中' }];
    expect(deriveVenueRegions(venues)).toEqual(['全部', '台北', '台中', '高雄']);
  });

  it('不在 REGIONS 常數中的髒資料地區會被濾掉', () => {
    const venues = [{ region: '台北' }, { region: '未知地區' }];
    expect(deriveVenueRegions(venues)).toEqual(['全部', '台北']);
  });

  it('空陣列時仍回傳只含「全部」的陣列', () => {
    expect(deriveVenueRegions([])).toEqual(['全部']);
  });
});

describe('parseVenueSort', () => {
  it('合法值原樣回傳', () => {
    expect(parseVenueSort('composite')).toBe('composite');
    expect(parseVenueSort('eventCount')).toBe('eventCount');
    expect(parseVenueSort('newest')).toBe('newest');
  });

  it('distance 視為合法值（venue-distance-sort）', () => {
    expect(parseVenueSort('distance')).toBe('distance');
  });

  it('不合法值 fallback 為新預設值 composite（Phase 2.8：2026-09 裁定推翻原 newest 預設）', () => {
    expect(parseVenueSort('random')).toBe('composite');
    expect(parseVenueSort('')).toBe('composite');
    expect(parseVenueSort('foo')).toBe('composite');
  });
});

describe('parseVenueCapacity', () => {
  it('合法值原樣回傳', () => {
    expect(parseVenueCapacity('all')).toBe('all');
    expect(parseVenueCapacity('20以下')).toBe('20以下');
    expect(parseVenueCapacity('60以上')).toBe('60以上');
  });

  it('不合法值 fallback 為 all', () => {
    expect(parseVenueCapacity('999')).toBe('all');
    expect(parseVenueCapacity('')).toBe('all');
  });
});

describe('parseVenuePage', () => {
  it('正整數字串回傳對應數字', () => {
    expect(parseVenuePage('3')).toBe(3);
  });

  it('非正整數（0、負數、非數字字串）fallback 為 1', () => {
    expect(parseVenuePage('0')).toBe(1);
    expect(parseVenuePage('-1')).toBe(1);
    expect(parseVenuePage('abc')).toBe(1);
    expect(parseVenuePage('')).toBe(1);
  });

  // Regression: parseInt() 對這類「前綴看起來像數字」或「有小數點」的字串太寬容
  // （parseInt('2abc', 10) === 2、parseInt('1.5', 10) === 1），不是乾淨的正整數就該
  // fallback 為 1，不能被靜默轉型成一個「看起來合理」但並非使用者/URL 原意的頁碼。
  it('非乾淨的正整數字串（混雜字元、小數）fallback 為 1，不做寬鬆轉型', () => {
    expect(parseVenuePage('2abc')).toBe(1);
    expect(parseVenuePage('1.5')).toBe(1);
  });

  it('乾淨的正整數字串正確解析', () => {
    expect(parseVenuePage('3')).toBe(3);
  });
});

describe('regionFromCity', () => {
  it.each([
    ['臺北市', '台北'],
    ['新北市', '新北'],
    ['彰化縣', '彰化'],
    ['新竹縣', '新竹'],
    ['臺東縣', '台東'],
    ['連江縣', '連江'],
  ])('%s → %s', (city, region) => {
    expect(regionFromCity(city)).toBe(region);
  });

  it.each(['', 'Taipei City', '東京都'])('對不上清單 %j → null', (city) => {
    expect(regionFromCity(city)).toBeNull();
  });
});

describe('canPermanentlyDeleteVenue', () => {
  it.each(['pending', 'rejected', 'inactive'] as const)('%s、沒有活動 → 可刪', (status) => {
    expect(canPermanentlyDeleteVenue({ status, eventCount: 0 })).toBe(true);
  });

  it('上架中、或有關聯活動 → 不可刪', () => {
    expect(canPermanentlyDeleteVenue({ status: 'active', eventCount: 0 })).toBe(false);
    expect(canPermanentlyDeleteVenue({ status: 'inactive', eventCount: 1 })).toBe(false);
  });

  it('沒列在可刪清單的狀態 → 不可刪', () => {
    expect(canPermanentlyDeleteVenue({ status: 'scheduled', eventCount: 0 })).toBe(false);
  });
});

describe('parseVenueRegion / regionToSlug', () => {
  it('slug 和舊的中文值都解析成中文地區', () => {
    expect(parseVenueRegion('taipei')).toBe('台北');
    expect(parseVenueRegion('new-taipei')).toBe('新北');
    expect(parseVenueRegion('台北')).toBe('台北');
  });

  it('大小寫、臺／市縣寫法也認得', () => {
    expect(parseVenueRegion('Taipei')).toBe('台北');
    expect(parseVenueRegion('臺北')).toBe('台北');
    expect(parseVenueRegion('台中市')).toBe('台中');
  });

  it('不認得的值視為「全部」', () => {
    expect(parseVenueRegion('foo')).toBe('全部');
    expect(parseVenueRegion('全部')).toBe('全部');
    expect(parseVenueRegion('constructor')).toBe('全部');
    expect(parseVenueRegion('__proto__')).toBe('全部');
  });

  it('地區轉 slug；「全部」和不在 REGIONS 的值回 null', () => {
    expect(regionToSlug('高雄')).toBe('kaohsiung');
    expect(regionToSlug('臺北')).toBe('taipei');
    expect(regionToSlug('全部')).toBeNull();
    expect(regionToSlug('其他')).toBeNull();
  });
});
