// Firebase Timestamp 型別
export interface FirebaseTimestamp {
  _seconds: number;
  _nanoseconds: number;
}

export interface Artist {
  id: string;
  slug?: string; // 人類可讀的 URL slug（例：bts, blackpink）
  stageName: string; // 英文藝名（必填）
  stageNameZh?: string; // 中文藝名（選填）
  groupNames?: string[]; // 團名陣列（選填，支援多個團名）
  realName?: string; // 本名（選填）
  birthday?: string; // 生日 (YYYY-MM-DD)
  profileImage?: string; // 照片 URL
  status: 'pending' | 'approved' | 'rejected' | 'exists';
  rejectedReason?: string; // 拒絕原因（只有當 status === 'rejected' 時才有）
  createdBy: string;
  createdAt: FirebaseTimestamp | string; // ISO string format
  updatedAt: FirebaseTimestamp | string; // ISO string format
  coffeeEventCount?: number; // 進行中的生咖活動數量
}

export type EventSource = 'import' | 'submission';

export interface CoffeeEvent {
  id: string;
  slug?: string;
  artists: Array<{
    id: string;
    slug?: string;
    name: string;
    profileImage?: string;
  }>; // 支援聯合應援
  title: string;
  description: string;
  location: {
    name: string; // 地點名稱
    address: string;
    city?: string;
    coordinates: {
      lat: number;
      lng: number;
    };
    placeId?: string;
    venueId?: string;
    venueActive?: boolean;
  };
  datetime: {
    start: FirebaseTimestamp;
    end: FirebaseTimestamp;
  };
  socialMedia: {
    instagram?: string;
    x?: string; // X (前 Twitter)
    threads?: string;
  };
  mainImage?: string; // 主要圖片 URL
  detailImage?: string[]; // 詳細圖片 URL
  status: 'pending' | 'approved' | 'rejected';
  source?: EventSource; // 只有管理員 API 會回傳；舊後端或回填前可能缺值
  rejectedReason?: string; // 拒絕原因（只有當 status === 'rejected' 時才有）
  createdBy: string;
  createdAt: FirebaseTimestamp;
  updatedAt: FirebaseTimestamp;
  isFavorited?: boolean; // 收藏狀態（登入時才有）
  viewCount?: number;
  reservation?: {
    url?: string;
    startAt?: FirebaseTimestamp;
  };
  untilGone?: boolean; // datetime.end is only the takedown time; never display it
  // Admin APIs only: the preview-link key (import events; old ones may lack it) and the creator's role
  previewKey?: string;
  createdByRole?: 'admin' | 'user';
  createdByEmail?: string;
}

// GET /events/:id/preview — always 200; invalid hides which condition failed
export type EventPreviewResponse =
  | { state: 'valid'; event: CoffeeEvent }
  | { state: 'published'; id: string; slug: string | null }
  | { state: 'invalid' };

export interface TrendingEventsResponse {
  events: CoffeeEvent[];
  total: number;
}

// GET /events/reservations 的白名單欄位（design-backend.md）；slug 舊活動可能為 null
export interface ReservationEventItem {
  id: string;
  slug: string | null;
  title: string;
  mainImage?: string;
  datetime: { start: FirebaseTimestamp; end: FirebaseTimestamp };
  artists: Array<{ id: string; name: string }>;
  reservation: { url: string; startAt?: FirebaseTimestamp };
  untilGone?: boolean; // datetime.end is only the takedown date; never display it
}

export interface ReservationEventsResponse {
  events: ReservationEventItem[];
  total: number;
}

export interface User {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: 'user' | 'admin';
  createdAt: string;
}

// 用戶資料更新請求格式
export interface UpdateUserRequest {
  displayName?: string;
}

// API 回應型別
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// GET /events 回傳的活動項目：datetime 已改為 ISO 8601 字串（跟 /events/map-data 一致）。
// 其他回傳活動資料的 API（收藏、我的投稿等）沒有跟進，仍是 CoffeeEvent 的 FirebaseTimestamp 格式，
// 所以不能直接改 CoffeeEvent 本身，只針對這支 API 的 response 另外定義型別。
export type EventListItem = Omit<CoffeeEvent, 'datetime'> & {
  datetime: {
    start: string;
    end: string;
  };
};

// Events API 回應格式
export interface EventsResponse {
  events: EventListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    search?: string;
    artistId?: string;
    status?: string;
    region?: string;
  };
}

export interface MapEvent {
  id: string;
  location: {
    address: string; // 地址
    coordinates: { lat: number; lng: number };
    name: string; // 店家名稱
    city?: string;
  };
  title: string;
  mainImage: string;
  datetime: {
    start: string;
    end: string;
  };
  slug?: string;
  untilGone?: boolean;
}

// 地圖資料回應格式
export interface MapDataResponse {
  events: Array<MapEvent>;
  total: number;
}

// 搜尋參數
export interface EventSearchParams {
  search?: string; // 搜尋標題、藝人名稱、地址、描述
  artistId?: string; // 特定藝人ID
  status?: 'all' | 'pending' | 'approved' | 'rejected'; // 預設 'approved' (審核狀態)
  region?: string; // 地區名稱（台北市、新北市等）
  createdBy?: string; // 創建者 UID（篩選用戶自己的投稿）
  page?: number; // 頁數，預設1
  limit?: number; // 每頁筆數，預設50，最大100
  sortBy?: 'title' | 'startTime' | 'createdAt'; // 排序欄位
  sortOrder?: 'asc' | 'desc'; // 排序方向
  startTimeFrom?: string; // 開始時間範圍（從）
  startTimeTo?: string; // 開始時間範圍（到）
  checkFavorite?: boolean; // 是否檢查收藏狀態（登入時才有效）
}

// 地圖相關型別
export interface MapCenter {
  lat: number;
  lng: number;
  zoom: number;
}

export interface EventMarker {
  id: string;
  title: string;
  mainImage?: string;
  location: {
    name: string;
    address: string;
    coordinates: { lat: number; lng: number };
  };
  datetime: {
    start: FirebaseTimestamp;
    end: FirebaseTimestamp;
  };
}

// 建立活動的請求格式
export interface CreateEventRequest {
  artistIds: string[]; // 必填，藝人ID陣列（支援聯合應援）
  title: string; // 必填
  description: string; // 必填
  location: {
    // 必填
    name: string; // 地點名稱
    address: string;
    city: string;
    placeId?: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  datetime: {
    // 必填
    start: FirebaseTimestamp;
    end: FirebaseTimestamp;
  };
  socialMedia?: {
    // 可選
    instagram?: string;
    x?: string;
    threads?: string;
  };
  mainImage?: string; // 主要圖片 URL
  detailImage?: string[]; // 詳細圖片 URL
  submitterEmail?: string; // 匿名用戶可選填的 email
  reservation?: {
    url?: string;
    startAt?: FirebaseTimestamp;
  };
  untilGone?: boolean;
  source?: EventSource; // 只有管理員匯入工具會帶 'import'
}

// 藝人編輯請求格式
export interface UpdateArtistRequest {
  stageName?: string;
  stageNameZh?: string;
  groupNames?: string[];
  realName?: string;
  birthday?: string; // YYYY-MM-DD
  profileImage?: string;
}

// 審核請求格式
export interface ArtistReviewRequest {
  status: 'approved' | 'rejected' | 'exists';
  reason?: string; // 拒絕時使用
  adminUpdate?: {
    groupNames?: string[]; // 審核通過時可設定團名陣列
  };
}

// 拒絕請求格式
export interface RejectRequest {
  reason?: string;
}

// 編輯活動的請求格式
export interface UpdateEventRequest {
  title?: string;
  description?: string;
  location?: {
    name: string;
    address: string;
    city: string;
    placeId?: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  datetime?: {
    start: FirebaseTimestamp;
    end: FirebaseTimestamp;
  };
  socialMedia?: {
    instagram?: string;
    x?: string;
    threads?: string;
  };
  mainImage?: string;
  detailImage?: string[];
  // null 代表清除整個預約資訊
  reservation?: {
    url?: string;
    startAt?: FirebaseTimestamp;
  } | null;
  untilGone?: boolean;
}

// 用戶收藏
export interface UserFavorite {
  id: string;
  userId: string;
  eventId: string;
  createdAt: FirebaseTimestamp;
}

// 收藏篩選參數
export interface FavoriteFilterParams {
  sort?: 'favoritedAt' | 'startTime';
  sortOrder?: 'asc' | 'desc';
  status?: 'notEnded' | 'active' | 'upcoming' | 'ended' | 'all'; // 預設 notEnded
  artistIds?: string[]; // 篩選包含特定藝人的活動
  page?: number;
  limit?: number;
}

// 收藏列表回應格式
export interface FavoritesResponse {
  favorites: Array<{
    favorite: UserFavorite;
    event: CoffeeEvent;
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// 檢查收藏狀態回應
export interface FavoriteCheckResponse {
  isFavorited: boolean;
}

// 我的投稿（分頁）：單一資源統計
export interface UserSubmissionResourceSummary {
  total: number;
  pending: number;
  approved: number;
}

export interface UserSubmissionsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UserSubmissionsEventsResponse {
  events: CoffeeEvent[];
  summary: UserSubmissionResourceSummary;
  pagination: UserSubmissionsPagination;
}

export interface UserSubmissionsArtistsResponse {
  artists: Artist[];
  summary: UserSubmissionResourceSummary;
  pagination: UserSubmissionsPagination;
}

// Backend computes this in Taipei time after reading cache (venue-tags design-backend §5)
export type VenueEventTimeStatus = 'ongoing' | 'upcoming' | 'ended';

export interface VenueEventCard {
  id: string;
  title: string;
  artistName: string;
  startDate: string;
  endDate: string;
  coverImage: string;
  slug: string | null;
  timeStatus?: VenueEventTimeStatus | null;
  untilGone?: boolean;
}

// ─── Venue tags (venue-tags) ────────────────────────────────────────────────

// Unlimited { slug }; limited without date { slug, limited: true }; limited until { slug, limited: true, until }
export interface VenueTag {
  slug: string;
  limited?: true;
  until?: string; // Taipei calendar date YYYY-MM-DD; still visible on that day
}

export type VenueTagGroupKey = 'price' | 'service' | 'transport' | 'space' | 'equipment';

export interface VenueTagGroup {
  key: VenueTagGroupKey;
  label: string;
  order: number;
}

export interface VenueTagDefinition {
  slug: string;
  group: VenueTagGroupKey;
  label: string;
  order: number;
  cardRank?: number;
}

export interface VenueTagDictionary {
  groups: VenueTagGroup[];
  tags: VenueTagDefinition[];
}

export type CapacityRange = '20以下' | '20-40' | '40-60' | '60以上';

// ─── Transit stops (venue-tags design-backend §10) ─────────────────────────

export type TransitType = 'mrt' | 'light_rail' | 'train' | 'hsr' | 'bus';

export interface TransitStop {
  type: TransitType;
  station: string;
  walkMinutes: number | null;
}

// ─── Store submission questionnaire (venue-tags design-backend §3.2) ───────

export type VenueUseOption = 'goods_distribution' | 'can_decorate' | 'private_booking';
export type VenueServiceOption =
  | 'parcel_receiving'
  | 'early_setup'
  | 'custom_menu'
  | 'beginner_friendly';
export type VenueSpaceOption =
  | 'cafe'
  | 'exhibition_space'
  | 'bar'
  | 'multi_space'
  | 'takeaway_shop';
export type VenueEquipmentOption = 'projector' | 'sound_system' | 'display_fixtures';

export interface VenueConditionFees {
  venueFee?: 'free' | 'paid' | 'depends';
  freeVenueLimited?: boolean;
  freeVenueUntil?: string;
  guarantee?: 'yes' | 'no';
  deposit?: 'yes' | 'no';
  discussable?: boolean;
}

export interface VenueConditionAnswers {
  uses: { options: VenueUseOption[]; discussable?: boolean };
  fees?: VenueConditionFees;
  services: { options: VenueServiceOption[]; discussable?: boolean };
  spaceTypes: { options: VenueSpaceOption[] };
  equipment?: VenueEquipmentOption[];
  note?: string;
  sourceLinks?: string[];
  calendarUrl?: string;
}

export type VenueSuggestedTag = VenueTag & { source: 'store' | 'auto' };

// Admin detail only (design-backend §3.3, §7.3)
export interface VenueSubmissionRecord {
  submittedAt: FirebaseTimestamp | string;
  answers: VenueConditionAnswers;
  suggestedTags: VenueSuggestedTag[];
  confirmedAt: FirebaseTimestamp | string | null;
}

export interface VenueDetail {
  id: string;
  name: string;
  address: string;
  region: string;
  lat: number;
  lng: number;
  placeId: string;
  nearestMrt: string | null;
  mrtWalkMinutes: number | null;
  capacityRange: CapacityRange | null;
  eventCount: number;
  coverPhoto: string | null;
  description: string;
  otherPhotos: string[];
  hostTags: string[];
  status: 'active' | 'inactive' | 'pending' | 'rejected';
  socialMedia?: {
    threads?: string;
    instagram?: string;
    line?: string;
  };
  preferredContact?: 'instagram' | 'threads' | 'line' | 'form' | 'other';
  contactUrl?: string;
  bookingFormUrl?: string | null;
  // venue-tags fields; optional so pre-deploy responses and old fixtures still type-check
  tags?: VenueTag[];
  sourceLinks?: string[];
  equipmentNote?: string;
  infoUpdatedOn?: string | null;
  // Admin detail only; never returned by public endpoints
  calendarUrl?: string | null;
  // null = venue never saved transit stops yet; [] = cleared (design-backend §10.5)
  transitStops?: TransitStop[] | null;
  // Admin detail only; absent for admin-created and legacy venues
  submission?: VenueSubmissionRecord;
  updatedAt?: FirebaseTimestamp | string;
  events: VenueEventCard[];
}

// ─── 後台場地重新選擇地點（venue-place-reselect）─────────────────────────────

export type PlaceReselectAddressChoice = 'existing' | 'google';

export interface PlaceReselectLinkableEvent {
  id: string;
  title: string;
}

export interface VenuePlaceReselectPreview {
  placeId: string;
  unchanged: boolean;
  google: {
    formattedAddress: string;
    lat: number;
    lng: number;
    isAddressType: boolean;
  };
  address: {
    current: string;
    google: string;
    sameAfterNormalize: boolean;
    choiceRequired: boolean;
  };
  // 最多 100 筆名單；linkableEventCount 才是實際總數
  linkableEvents: PlaceReselectLinkableEvent[];
  linkableEventCount: number;
}

export interface VenuePlaceReselectResult {
  venueId: string;
  placeId: string;
  lat: number;
  lng: number;
  address: string;
  linkedEvents: PlaceReselectLinkableEvent[];
  linkedCount: number;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  region: string;
  lat: number;
  lng: number;
  nearestMrt: string | null;
  mrtWalkMinutes: number | null;
  capacityRange: CapacityRange | null;
  eventCount: number;
  coverPhoto: string | null;
  otherPhotos?: string[];
  hostTags?: string[];
  // Optional so responses from before the backend deploy still type-check
  tags?: VenueTag[];
  // null = never saved (fall back to nearestMrt); [] = cleared (design-backend §10.5)
  transitStops?: TransitStop[] | null;
  status: 'active' | 'inactive' | 'pending' | 'rejected';
  socialMedia?: {
    threads?: string;
    instagram?: string;
    line?: string;
  };
  createdAt?: FirebaseTimestamp | string;
  updatedAt?: FirebaseTimestamp | string;
}

export interface PlacePrediction {
  place_id: string;
  description: string;
  structured_formatting?: {
    main_text: string;
    secondary_text: string;
  };
}

export interface PlaceDetails {
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  formatted_address: string;
  name: string;
  city: string;
  // Google place types; 'establishment' means a business, not a plain address (design-backend §3.6)
  types?: string[];
}

export interface UpdateVenueData {
  name?: string;
  address?: string;
  region?: string;
  nearestMrt?: string;
  mrtWalkMinutes?: number | null;
  capacityRange?: CapacityRange | null;
  description?: string;
  otherPhotos?: string[];
  hostTags?: string[];
  coverPhoto?: string;
  status?: 'active' | 'inactive' | 'pending' | 'rejected';
  socialMedia?: {
    threads?: string;
    instagram?: string;
    line?: string;
  };
  preferredContact?: 'instagram' | 'threads' | 'line' | 'form' | 'other';
  contactUrl?: string;
  bookingFormUrl?: string | null;
  // venue-tags fields; PATCH leaves omitted fields untouched, '' / null clear them
  tags?: VenueTag[];
  sourceLinks?: string[];
  equipmentNote?: string;
  infoUpdatedOn?: string | null;
  calendarUrl?: string | null;
  // Omitted = untouched; [] clears (design-backend §10.2)
  transitStops?: TransitStop[];
  // true confirms pending store suggestions in the same write (design-backend §7.4)
  confirmSuggestions?: boolean;
}

export interface CreateVenueData {
  name: string;
  address: string;
  region: string;
  capacityRange?: CapacityRange;
  description?: string;
  coverPhoto?: string;
  otherPhotos?: string[];
  hostTags?: string[];
  nearestMrt?: string;
  mrtWalkMinutes?: number;
  lat?: number;
  lng?: number;
  placeId?: string;
  socialMedia?: {
    threads?: string;
    instagram?: string;
    line?: string;
  };
  preferredContact?: 'instagram' | 'threads' | 'line' | 'form' | 'other';
  contactUrl?: string;
  bookingFormUrl?: string;
  // venue-tags fields; admin create only (the submission schema drops them)
  tags?: VenueTag[];
  sourceLinks?: string[];
  equipmentNote?: string;
  infoUpdatedOn?: string | null;
  calendarUrl?: string | null;
  transitStops?: TransitStop[];
}

// POST /venue-submissions body (design-backend §3.2, §7.4, §10.2)
export interface CreateVenueSubmissionData {
  name: string;
  address: string;
  region: string;
  capacityRange: CapacityRange;
  placeId: string;
  lat: number;
  lng: number;
  transitStops: TransitStop[];
  description?: string;
  coverPhoto: string;
  otherPhotos?: string[];
  socialMedia?: { instagram?: string; threads?: string };
  preferredContact: 'instagram' | 'threads' | 'line';
  contactUrl?: string;
  bookingFormUrl?: string;
  venueConditions: VenueConditionAnswers;
}

export interface VenueFilterParams {
  region?: string[];
  capacityRange?: CapacityRange;
  search?: string;
  sort?: 'composite' | 'eventCount' | 'name' | 'newest' | 'random' | 'distance';
  page?: number;
  limit?: number;
  status?: 'active' | 'inactive' | 'pending' | 'rejected' | 'all';
  // Only meaningful when sort='distance'; rounded to 3 decimals by the caller before
  // being sent (venue-distance-sort). Ignored by the backend for any other sort.
  lat?: number;
  lng?: number;
}

export interface VenuesPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface VenuesResponse {
  venues: Venue[];
  // Absent for sort=random queries (backend does not paginate that mode).
  pagination?: VenuesPagination;
}

// ─── 活動貼文匯入（Phase A，admin-only） ──────────────────────────────────

export interface ParsedCaptionLocation {
  name: string;
  address: string;
  city: string;
  coordinates: { lat: number; lng: number };
  placeId: string;
}

export interface ParsedCaptionData {
  title: string | null;
  artistName: string | null;
  eventDateStart: string | null; // YYYY-MM-DD
  eventDateEnd: string | null; // YYYY-MM-DD
  location: ParsedCaptionLocation | null;
  socialMedia: { instagram?: string; threads?: string } | null;
}

export type ParseCaptionReason =
  | 'quota_exceeded'
  | 'gemini_unavailable'
  | 'parse_failed'
  | 'service_unavailable';

export type ParseCaptionResponse =
  | { success: true; parsed: ParsedCaptionData }
  | { success: false; reason?: ParseCaptionReason; message?: string; error?: string };

export type FetchImageReason =
  | 'fetch_failed'
  | 'invalid_content_type'
  | 'unsupported_format'
  | 'size_out_of_range'
  | 'blocked_host';

export type FetchImageResponse =
  | { success: true; imageUrl: string; filename: string }
  | { success: false; error: string; reason?: FetchImageReason };
