import { useSession } from '../../features/identity/hooks/useSession';
import { Link } from '../../shared/ui/Link';

export function AppFooter() {
  const { me, can } = useSession();
  const link = 'text-on-surface-variant hover:text-primary transition-colors';
  return <footer className="relative z-10 w-full bg-surface-container-lowest border-t border-surface-variant">
    <div className="max-w-[1240px] mx-auto px-gutter-mobile md:px-gutter py-space-xl flex flex-col gap-space-lg">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-lg font-label-md text-label-md">
        <nav aria-label="Khám phá" className="flex flex-col gap-space-xs"><span className="font-label-sm text-label-sm uppercase tracking-widest text-outline">Khám phá</span>
          <Link to="" className={link}>Trang chủ</Link><Link to="catalog" className={link}>Bộ sưu tập mua ngay</Link><Link to="auctions" className={link}>Phiên đấu giá</Link></nav>
        <nav aria-label="Tài khoản" className="flex flex-col gap-space-xs"><span className="font-label-sm text-label-sm uppercase tracking-widest text-outline">Tài khoản</span>
          {me ? <><Link to="profile" className={link}>Hồ sơ</Link>{can('ORDER.LIST') && <Link to="orders" className={link}>Đơn hàng</Link>}{can('WALLET.VIEW') && <Link to="wallet" className={link}>Ví của tôi</Link>}<Link to="notifications" className={link}>Thông báo</Link></>
            : <><Link to="login" className={link}>Đăng nhập</Link><Link to="register" className={link}>Đăng ký mua hàng</Link><Link to="register?type=seller" className={link}>Đăng ký bán hàng</Link></>}</nav>
      </div>
      <div className="border-t border-surface-variant/40 pt-space-md flex flex-col sm:flex-row items-center justify-between gap-space-sm">
        <p className="font-body-sm text-body-sm text-on-surface-variant">NEXUS Midnight Auction © 2026</p>
        <p className="font-label-sm text-label-sm text-outline tracking-wider uppercase text-center">Ví và thanh toán là số dư thử nghiệm / sandbox — không có tiền thật • Vận chuyển mô phỏng</p>
      </div>
    </div>
  </footer>;
}
