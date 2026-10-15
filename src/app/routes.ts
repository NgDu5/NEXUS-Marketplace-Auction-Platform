// Register implemented screens here. These routes are a plan, not working business screens.
export const moduleRoutes = [
  { module: 'identity', title: 'Tài khoản và uy tín', path: '/account' },
  { module: 'catalog', title: 'Hàng hóa và kiểm duyệt', path: '/catalog' },
  { module: 'commerce', title: 'Mua hàng và giao dịch', path: '/commerce' },
  { module: 'auction', title: 'Đấu giá', path: '/auctions' },
  { module: 'fulfillment', title: 'Tồn kho và vận chuyển', path: '/fulfillment' },
  { module: 'notification', title: 'Thông báo', path: '/notifications' },
] as const;
