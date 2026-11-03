import { useState } from 'react';
import { useSession } from '../../features/identity/hooks/useSession';
import { Link } from '../../shared/ui/Link';
import { Icon } from '../../shared/ui/Icon';

export function AppFooter() {
  const { me, can } = useSession();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const realLink = 'text-on-surface-variant/80 hover:text-primary transition-colors font-body-sm text-body-sm leading-relaxed';
  const dummyLink = 'text-on-surface-variant/80 hover:text-primary transition-colors font-body-sm text-body-sm leading-relaxed cursor-pointer';

  const onDummyClick = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 w-full bg-surface-container-lowest border-t border-surface-variant/80 text-on-surface pt-12 pb-8">
      <div className="max-w-[1240px] mx-auto px-gutter-mobile md:px-gutter flex flex-col gap-10">
        {/* Top 4-Column Navigation (Sephora Luxury Structure) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Cột 1: Về NEXUS */}
          <nav aria-label="Về NEXUS" className="flex flex-col gap-2.5">
            <h3 className="font-label-md text-label-md uppercase tracking-wider text-on-surface font-semibold pb-1 border-b border-surface-variant/30">
              Về NEXUS Auction
            </h3>
            <a href="#about" onClick={onDummyClick} className={dummyLink}>Giới thiệu Nhà đấu giá NEXUS</a>
            <a href="#experts" onClick={onDummyClick} className={dummyLink}>Hội đồng Giám định & Chuyên gia</a>
            <a href="#authenticity" onClick={onDummyClick} className={dummyLink}>Quy trình Xác thực & Niêm phong</a>
            <a href="#provenance" onClick={onDummyClick} className={dummyLink}>Minh bạch Nguồn gốc (Provenance)</a>
            <a href="#partners" onClick={onDummyClick} className={dummyLink}>Đối tác Bảo hiểm & Giám tuyển</a>
            <a href="#careers" onClick={onDummyClick} className={dummyLink}>Cơ hội Nghề nghiệp</a>
            <a href="#salerooms" onClick={onDummyClick} className={dummyLink}>Mạng lưới Phòng đấu Quốc tế</a>
          </nav>

          {/* Cột 2: Tài khoản & Đặc quyền */}
          <nav aria-label="Tài khoản của tôi" className="flex flex-col gap-2.5">
            <h3 className="font-label-md text-label-md uppercase tracking-wider text-on-surface font-semibold pb-1 border-b border-surface-variant/30">
              Tài khoản & Đặc quyền
            </h3>
            {me ? (
              <>
                <Link to="profile" className={realLink}>Hồ sơ cá nhân & Xác minh</Link>
                {can('ORDER.LIST') && <Link to="orders" className={realLink}>Quản lý Đơn hàng</Link>}
                {can('ORDER.LIST') && <Link to="auction-wins" className={realLink}>Lô đấu giá đã thắng</Link>}
                {can('WALLET.VIEW') && <Link to="wallet" className={realLink}>Ví số dư & Ký quỹ</Link>}
                {can('REPUTATION.VIEW') && <Link to="reputation" className={realLink}>Điểm uy tín Nhà sưu tầm</Link>}
                <Link to="addresses" className={realLink}>Sổ địa chỉ nhận hiện vật</Link>
                <Link to="notifications" className={realLink}>Hộp thư & Thông báo</Link>
                <Link to="security" className={realLink}>Bảo mật & Phiên làm việc</Link>
              </>
            ) : (
              <>
                <Link to="login" className={realLink}>Đăng nhập Tài khoản</Link>
                <Link to="register" className={realLink}>Đăng ký Người mua Đặc quyền</Link>
                <Link to="register?type=seller" className={realLink}>Đăng ký Nhà bán & Ký gửi</Link>
                <a href="#vip" onClick={onDummyClick} className={dummyLink}>Chính sách Thành viên VIP</a>
                <a href="#concierge" onClick={onDummyClick} className={dummyLink}>Dịch vụ Trợ lý Đấu giá Riêng</a>
              </>
            )}
            <Link to="seller-application" className={realLink}>Đăng ký Trở thành Người bán</Link>
          </nav>

          {/* Cột 3: Hỗ trợ & Quy chế đấu giá */}
          <nav aria-label="Hỗ trợ & Quy chế" className="flex flex-col gap-2.5">
            <h3 className="font-label-md text-label-md uppercase tracking-wider text-on-surface font-semibold pb-1 border-b border-surface-variant/30">
              Hỗ trợ & Quy chế
            </h3>
            <a href="#rules" onClick={onDummyClick} className={dummyLink}>Quy chế Đấu giá Nửa đêm</a>
            <a href="#bidding-guide" onClick={onDummyClick} className={dummyLink}>Hướng dẫn Ra giá & Bước giá</a>
            <a href="#anti-sniping" onClick={onDummyClick} className={dummyLink}>Cơ chế Gia hạn Giờ chót</a>
            <a href="#payment-methods" onClick={onDummyClick} className={dummyLink}>Phương thức Thanh toán & Ký quỹ</a>
            <a href="#armored-shipping" onClick={onDummyClick} className={dummyLink}>Vận chuyển Bọc thép & Bảo hiểm 100%</a>
            <a href="#dispute" onClick={onDummyClick} className={dummyLink}>Chính sách Khiếu nại & Hoàn tiền</a>
            <a href="#faqs" onClick={onDummyClick} className={dummyLink}>Câu hỏi thường gặp (FAQs)</a>
            <a href="#contact" onClick={onDummyClick} className={dummyLink}>Liên hệ Ban Quản trị</a>
          </nav>

          {/* Cột 4: Khám phá & Dịch vụ */}
          <nav aria-label="Khám phá hiện vật" className="flex flex-col gap-2.5">
            <h3 className="font-label-md text-label-md uppercase tracking-wider text-on-surface font-semibold pb-1 border-b border-surface-variant/30">
              Khám phá & Dịch vụ
            </h3>
            <Link to="" className={realLink}>Trang chủ Phòng đấu</Link>
            <Link to="auctions" className={realLink}>Phiên Đấu giá Trực tiếp</Link>
            <Link to="catalog" className={realLink}>Bộ sưu tập Kiệt tác Mua ngay</Link>
            <a href="#private-sales" onClick={onDummyClick} className={dummyLink}>Giao dịch Kín (Private Sales)</a>
            <a href="#appraisal" onClick={onDummyClick} className={dummyLink}>Đặt lịch Thẩm định Tận nơi</a>
            <a href="#gift" onClick={onDummyClick} className={dummyLink}>Thẻ Quà tặng & Voucher Đấu giá</a>
            <a href="#catalog-print" onClick={onDummyClick} className={dummyLink}>Đặt mua Kỷ yếu Phiên đấu (Catalog)</a>
            <a href="#mobile-app" onClick={onDummyClick} className={dummyLink}>Ứng dụng Di động NEXUS Live</a>
          </nav>
        </div>

        {/* Middle Bar: Newsletter Signup, Social Links & Back to Top */}
        <div className="border-t border-surface-variant/40 pt-8 flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Newsletter Box */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full lg:w-auto">
            <label htmlFor="newsletter-input" className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant whitespace-nowrap font-medium">
              Nhận thông báo phiên đấu đặc quyền
            </label>
            {subscribed ? (
              <span className="text-primary font-label-sm text-label-sm flex items-center gap-1.5 py-2">
                <Icon name="check_circle" className="text-[18px]" />
                Cảm ơn bạn! Chúng tôi đã ghi nhận email.
              </span>
            ) : (
              <form onSubmit={handleSubscribe} className="flex items-center max-w-sm w-full">
                <input
                  id="newsletter-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Nhập email của bạn..."
                  className="bg-surface-container-low border border-surface-variant rounded-l px-3.5 py-2 text-on-surface placeholder:text-outline font-body-sm text-body-sm focus:outline-none focus:border-primary w-full transition-colors"
                />
                <button
                  type="submit"
                  aria-label="Đăng ký nhận tin"
                  className="bg-primary text-on-primary hover:bg-primary-container px-4 py-2 rounded-r transition-colors flex items-center justify-center h-[38px] active:scale-95"
                >
                  <Icon name="arrow_forward" className="text-[18px]" />
                </button>
              </form>
            )}
          </div>

          {/* Social Icons & Back to Top */}
          <div className="flex items-center justify-between w-full lg:w-auto gap-8">
            {/* Social Media Links */}
            <div className="flex items-center gap-4 text-on-surface-variant">
              {/* Facebook */}
              <a href="#facebook" onClick={onDummyClick} aria-label="Facebook" className="hover:text-primary transition-colors">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                </svg>
              </a>
              {/* Instagram */}
              <a href="#instagram" onClick={onDummyClick} aria-label="Instagram" className="hover:text-primary transition-colors">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              {/* X / Twitter */}
              <a href="#twitter" onClick={onDummyClick} aria-label="X (Twitter)" className="hover:text-primary transition-colors">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              {/* YouTube */}
              <a href="#youtube" onClick={onDummyClick} aria-label="YouTube" className="hover:text-primary transition-colors">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
              {/* Pinterest */}
              <a href="#pinterest" onClick={onDummyClick} aria-label="Pinterest" className="hover:text-primary transition-colors">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345-.09.375-.291 1.199-.332 1.357-.053.211-.174.256-.402.155-1.499-.696-2.435-2.883-2.435-4.643 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z" />
                </svg>
              </a>
            </div>

            {/* Back To Top Button (TOP ▲ matching Image 2) */}
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors cursor-pointer select-none py-1 group"
            >
              <span>TOP</span>
              <span className="text-[11px] transition-transform duration-200 group-hover:-translate-y-0.5">▲</span>
            </button>
          </div>
        </div>

        {/* Bottom Legal & Operational Info */}
        <div className="border-t border-surface-variant/30 pt-6 flex flex-col gap-3 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-body-sm font-body-sm text-outline">
            <p>
              Bản quyền © 2026 NEXUS Luxury Auction House, Inc. Bảo lưu mọi quyền.
            </p>
            <div className="flex items-center gap-4 text-outline font-label-sm text-label-sm">
              <a href="#terms" onClick={onDummyClick} className="hover:text-primary transition-colors">Điều khoản dịch vụ</a>
              <span>•</span>
              <a href="#privacy" onClick={onDummyClick} className="hover:text-primary transition-colors">Chính sách bảo mật</a>
              <span>•</span>
              <a href="#compliance" onClick={onDummyClick} className="hover:text-primary transition-colors">Giấy phép Đấu giá số 08/2026/TP-ĐGTS</a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 border-t border-surface-variant/20">
            <p className="font-label-sm text-label-sm text-outline">
              Tổng đài Chăm sóc Khách hàng VIP: <span className="text-on-surface-variant font-medium">1800 8899</span> (8:00 – 24:00 hàng ngày) • concierge@nexus-auction.com
            </p>
            <p className="font-label-sm text-label-sm text-primary/70 tracking-wider uppercase font-semibold text-center sm:text-right">
              Môi trường thử nghiệm / Sandbox — Không có tiền thật • Vận chuyển mô phỏng
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
