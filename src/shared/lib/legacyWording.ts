/* Sample names written by the first database fixtures. The database now holds proper wording (V65), but orders and auctions keep the
   old names in their frozen snapshots, so the same names are given here on the way to the screen. Only exact fixture strings. */
const LEGACY_NAMES: Record<string, string> = {
  'Hàng đấu giá demo': 'Bình gốm hoa lam',
  'Hàng cuối demo': 'Chén trà men ngọc',
  'Bàn phím demo': 'Dây da thủ công',
  'Chuột demo': 'Máy ảnh phim cổ',
  'Chứng từ demo': 'Tủ trưng bày sưu tầm',
  'Mô tả chuột giả': 'Máy ảnh phim đã qua sử dụng, thân kim loại, ống kính còn trong. Sản phẩm mẫu để dùng thử sàn.',
  'Mô tả bàn phím giả': 'Dây da bò khâu tay, khóa đồng. Sản phẩm mẫu để dùng thử sàn.',
  'Hàng giả phục vụ kiểm thử': 'Bình gốm vẽ lam đã qua sử dụng, men còn bóng. Sản phẩm mẫu để dùng thử đấu giá.',
  'Hàng giả cho test concurrent reserve': 'Chén trà gốm men ngọc, chỉ còn một chiếc. Sản phẩm mẫu để dùng thử sàn.',
  'Fake receipt fixture': 'Tủ kính trưng bày đồ sưu tầm. Sản phẩm mẫu để dùng thử sàn.',
  'Demo Admin': 'Quản trị viên',
  'Demo Support': 'Nhân viên hỗ trợ',
  'Demo Seller A': 'Người bán A',
  'Demo Seller B': 'Người bán B',
  'Demo Buyer A': 'Người mua A',
  'Demo Buyer B': 'Người mua B',
  'Demo Pickup A': 'Kho Người bán A',
  'Demo Pickup B': 'Kho Người bán B',
  'Thiết bị demo': 'Đồ sưu tầm khác',
};

export function plainLegacyNames<T>(value: T): T {
  if (typeof value === 'string') return (LEGACY_NAMES[value] ?? value) as T;
  if (Array.isArray(value)) return value.map(plainLegacyNames) as T;
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, plainLegacyNames(v)])) as T;
  }
  return value;
}
