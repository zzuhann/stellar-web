// Firebase 錯誤訊息對應
export const FIREBASE_ERROR_MESSAGES: Record<string, string> = {
  'auth/user-not-found': '找不到此用戶',
  'auth/wrong-password': '密碼錯誤',
  'auth/email-already-in-use': '此 Email 已被使用',
  'auth/weak-password': '密碼強度不足',
  'auth/invalid-email': 'Email 格式錯誤',
  'auth/too-many-requests': '嘗試次數過多，請稍後再試',
  'auth/web-storage-unsupported': '瀏覽器限制儲存功能，請改用 Safari/Chrome 一般模式再試',
  'auth/operation-not-supported-in-this-environment': '目前瀏覽器環境不支援此登入方式',
};

// CDN 域名
export const CDN_DOMAIN = 'https://cdn.stellar-zone.com/';

// 北到南地理順序
export const REGIONS = [
  '台北',
  '新北',
  '基隆',
  '桃園',
  '新竹',
  '苗栗',
  '台中',
  '彰化',
  '南投',
  '雲林',
  '嘉義',
  '台南',
  '高雄',
  '屏東',
  '宜蘭',
  '花蓮',
  '台東',
  '澎湖',
  '金門',
  '連江',
] as const;

export type Region = (typeof REGIONS)[number];

// URL `?region=` values; Chinese query strings get percent-encoded and look garbled when shared
export const REGION_SLUGS: Record<Region, string> = {
  台北: 'taipei',
  新北: 'new-taipei',
  基隆: 'keelung',
  桃園: 'taoyuan',
  新竹: 'hsinchu',
  苗栗: 'miaoli',
  台中: 'taichung',
  彰化: 'changhua',
  南投: 'nantou',
  雲林: 'yunlin',
  嘉義: 'chiayi',
  台南: 'tainan',
  高雄: 'kaohsiung',
  屏東: 'pingtung',
  宜蘭: 'yilan',
  花蓮: 'hualien',
  台東: 'taitung',
  澎湖: 'penghu',
  金門: 'kinmen',
  連江: 'lienchiang',
};
