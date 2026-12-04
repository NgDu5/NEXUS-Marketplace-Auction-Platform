/** GHN's own status words, in the words a buyer or a seller would use. Unknown words are shown as they come. */
const GHN: Record<string, string> = {
  ready_to_pick: 'Chờ lấy hàng', picking: 'Đang lấy hàng', money_collect_picking: 'Đang lấy hàng', picked: 'Đã lấy hàng',
  storing: 'Đang ở kho phân loại', transporting: 'Đang luân chuyển', sorting: 'Đang phân loại', delivering: 'Đang giao hàng', money_collect_delivering: 'Đang giao hàng',
  delivered: 'Đã giao thành công', delivery_fail: 'Giao không thành công', waiting_to_return: 'Chờ hoàn hàng', return: 'Đang hoàn hàng', return_transporting: 'Đang hoàn hàng', return_sorting: 'Đang hoàn hàng',
  returning: 'Đang hoàn hàng', return_fail: 'Hoàn hàng không thành công', returned: 'Đã hoàn hàng', cancel: 'Đã hủy', damage: 'Hàng hư hỏng', lost: 'Thất lạc',
};

export const carrierStatusLabel = (status: string | null | undefined): string | null => (status ? GHN[status] ?? status : null);
