// Events and artists share the review flow; 'exists' only appears on artists
export const REVIEW_STATUS_LABEL: Record<string, string> = {
  pending: '待審核',
  approved: '已通過',
  rejected: '已拒絕',
  exists: '已存在',
};
