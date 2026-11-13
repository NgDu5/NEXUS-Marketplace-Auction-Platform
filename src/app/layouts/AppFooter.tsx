import { useSession } from '../../features/identity/hooks/useSession';
import { Link } from '../../shared/ui/Link';
import { BrandLogo } from './BrandLogo';

export function AppFooter() {
  const { me, can } = useSession();
  const link = 'text-white/60 hover:text-[#dbc39c] transition-colors text-xs font-light tracking-wide';

  return (
    <footer className="relative z-10 w-full mt-24 border-t border-white/10 bg-[#1e221b]/80 backdrop-blur-xl">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16 flex flex-col gap-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 flex flex-col gap-4">
            <BrandLogo />
            <p className="text-white/50 text-xs leading-relaxed max-w-sm font-light mt-2">
              NEXUS Living Vault — Sàn giao dịch và đấu giá sản phẩm độc bản được bảo trợ bởi triết lý thẩm mỹ tự nhiên, công nghệ tương tác 3D và bảo mật giao dịch tuyệt đối.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <nav aria-label="Khám phá" className="flex flex-col gap-3">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#c3a47b] font-semibold">
                Khám Phá
              </span>
              <Link to="" className={link}>Trang chủ</Link>
              <Link to="catalog" className={link}>Bộ sưu tập mua ngay</Link>
              <Link to="auctions" className={link}>Phiên đấu giá trực tiếp</Link>
            </nav>

            <nav aria-label="Tài khoản" className="flex flex-col gap-3">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#c3a47b] font-semibold">
                Không Gian Riêng
              </span>
              {me ? (
                <>
                  <Link to="profile" className={link}>Hồ sơ lưu trữ</Link>
                  {can('ORDER.LIST') && <Link to="orders" className={link}>Đơn hàng đã chốt</Link>}
                  {can('WALLET.VIEW') && <Link to="wallet" className={link}>Ví ký quỹ</Link>}
                  <Link to="notifications" className={link}>Thông báo phiên</Link>
                </>
              ) : (
                <>
                  <Link to="login" className={link}>Đăng nhập phòng đấu</Link>
                  <Link to="register" className={link}>Đăng ký thành viên</Link>
                  <Link to="register?type=seller" className={link}>Ủy thác bán sản phẩm</Link>
                </>
              )}
            </nav>

            <div className="flex flex-col gap-3 col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#c3a47b] font-semibold">
                Bảo Chứng
              </span>
              <p className="text-white/40 text-[11px] leading-relaxed font-light">
                Mọi tác phẩm đều trải qua quy trình giám định lai lịch, tình trạng vật lý và niêm phong bảo hiểm trước khi niêm yết.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className="font-serif text-sm text-white/60">
            NEXUS Living Vault © 2026 • Curated Heritage Experience
          </p>
        </div>
      </div>
    </footer>
  );
}
