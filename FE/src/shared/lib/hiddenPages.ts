/**
 * Pages hidden for the time being. Nothing is deleted: the pages, the API and the stored data stay.
 * Remove a line here to bring that page back with its menu entry and links.
 */
export const HIDDEN_PAGES: readonly string[] = [
  'seller/inventory/ledger', // Lịch sử tồn kho
  'operations/dossier-appraisals', // Giám định hồ sơ hiện vật (and the seller's "send for appraisal" panel)
  'operations/review-moderation', // Kiểm duyệt đánh giá
  'admin/roles', // Phân quyền & vai trò (27/11/2026): the four built-in roles stay as seeded
];

/** True for a hidden page and anything under it; accepts a link with or without a query. */
export const isHiddenPage = (to: string) => {
  const path = to.split('?')[0];
  return HIDDEN_PAGES.some((page) => path === page || path.startsWith(page + '/'));
};
