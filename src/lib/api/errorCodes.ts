export const ERROR_CODE_MESSAGES: Record<string, string> = {
  AUTH_TOKEN_MISSING: '請先登入後再試',
  AUTH_TOKEN_INVALID: '請重新登入',
  ADMIN_REQUIRED: '權限不足',
  AUTH_REQUIRED: '請先登入後再試',
  FORBIDDEN: '權限不足',
  USER_NOT_FOUND: '找不到使用者資料',
  FAVORITE_ALREADY_EXISTS: '此活動已在「我想去」中',
  FAVORITE_NOT_FOUND: '「我想去」中的活動不存在',
  EVENT_NOT_FAVORITABLE: '只有已通過審核的活動可以加入「我想去」',
  EVENT_NOT_FOUND: '活動不存在或已被刪除',
  EVENT_EDIT_FORBIDDEN: '沒有權限編輯此活動',
  EVENT_DELETE_FORBIDDEN: '沒有權限刪除此活動',
  EVENT_RESUBMIT_FORBIDDEN: '沒有權限重新送審此活動',
  EVENT_RESUBMIT_INVALID_STATE: '只有已拒絕的活動才能重新送審',
  VENUE_NOT_FOUND: '場地不存在或已被刪除',
  VENUE_HAS_EVENTS: '此場地仍有相關活動，請先刪除相關活動',
  ARTIST_NOT_FOUND: '藝人不存在或已被刪除',
  ARTIST_EDIT_FORBIDDEN: '沒有權限編輯此藝人',
  ARTIST_RESUBMIT_FORBIDDEN: '沒有權限重新送審此藝人',
  ARTIST_RESUBMIT_INVALID_STATE: '只有已拒絕的藝人才能重新送審',
  ARTIST_HAS_EVENTS: '此藝人已有生日應援活動，無法刪除',
  IMAGE_TOO_LARGE: '圖片大小不能超過 5MB',
  IMAGE_UNSUPPORTED_FORMAT: '圖片格式不支援，請使用 JPG、PNG 或 WebP 格式',
  IMAGE_FILE_MISSING: '請選擇要上傳的圖片',
  IMAGE_URL_MISSING: '圖片網址無效',
  IMAGE_URL_INVALID: '圖片網址無效',
  INTERNAL_ERROR: '伺服器發生錯誤，請稍後再試',
  SERVICE_UNAVAILABLE: '服務暫時無法使用，請稍後再試',
  CONTACT_SUBMISSION_FAILED: '聯絡表單送出失敗，請稍後再試',
  PLACES_API_ERROR: '地點搜尋服務暫時無法使用，請稍後再試',
  RATE_LIMITED: '請求過於頻繁，請稍後再試',
  ROUTE_NOT_FOUND: '找不到此頁面或資源',
  PREVIEW_LINK_INVALID: '這個連結已失效',
  PREVIEW_CLAIM_GOOGLE_REQUIRED: '認領活動需要 Google 帳號，請登入 Google',
  PREVIEW_CLAIM_ADMIN: '管理員帳號不能認領活動，請用主辦的 Google 帳號',
  PREVIEW_KEY_NOT_IMPORT: '只有匯入的活動才有預覽連結',
};

// Reads the backend's `code` from an axios error (undefined for network errors and others)
export function getApiErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('response' in error)) return undefined;
  const data = (error as { response?: { data?: { code?: unknown } } }).response?.data;
  return typeof data?.code === 'string' ? data.code : undefined;
}

export const FIELD_LABELS: Record<string, string> = {
  displayName: '顯示名稱',
  stageName: '英文名稱',
  title: '活動標題',
  eventId: '活動',
  artistIds: '藝人',
  'location.coordinates': '地點座標',
  limit: '筆數',
  status: '狀態',
  nearestMrt: '最近捷運站',
  mrtWalkMinutes: '步行分鐘數',
  capacityRange: '容納人數',
  coverPhoto: '封面圖片',
  otherPhotos: '其他照片',
  hostTags: '場地標籤',
  preferredContact: '偏好聯絡方式',
  socialMedia: '社群帳號',
  contactUrl: 'LINE 連結',
  bookingFormUrl: '預約表單網址',
  transitStops: '交通方式',
  'venueConditions.uses': '主辦可以在這裡做什麼',
  'venueConditions.fees': '佈置、辦生咖的費用',
  'venueConditions.services': '可以提供的服務',
  'venueConditions.spaceTypes': '空間類型',
  'venueConditions.equipment': '設備',
  'venueConditions.note': '還有什麼想讓主辦知道的',
  'venueConditions.sourceLinks': '給主辦的說明文件',
  'venueConditions.calendarUrl': '檔期行事曆連結',
  submitterEmail: '信箱',
};

// HTTP status from an axios error (undefined for network errors and non-axios errors)
export function getApiErrorStatus(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null || !('response' in error)) return undefined;
  const status = (error as { response?: { status?: unknown } }).response?.status;
  return typeof status === 'number' ? status : undefined;
}
