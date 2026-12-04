import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../features/identity/hooks/useSession';
import { homeFor } from '../../features/identity/workspaces';
import { cartQuery } from '../../features/checkout/api';
import { NotificationBell } from '../../features/notifications/NotificationBell';
import { WalletChip } from '../../features/wallet/components/WalletChip';
import { go } from '../../shared/lib/navigation';
import { Icon } from '../../shared/ui/Icon';
import { Link } from '../../shared/ui/Link';
import { BrandLogo } from './BrandLogo';
import { LogoutButton } from './common';
import { UserNavPill } from './UserNavPill';

export type HeaderSection = 'home' | 'auctions' | 'catalog' | 'policy' | 'account';
const NAV: [string, string, HeaderSection][] = [
  ['', 'Khám phá', 'home'],
  ['auctions', 'Phiên đấu giá', 'auctions'],
  ['catalog', 'Bộ sưu tập', 'catalog'],
  ['policies', 'Chính sách', 'policy'],
];

export function AppHeader({ active, minimal = false }: { active?: HeaderSection; minimal?: boolean }) {
  const { me, can, sellerReady } = useSession();
  const buyer = can('CART.MANAGE');
  const cart = useQuery({ ...cartQuery(), enabled: !!me && buyer, staleTime: 15000 });
  const [q, setQ] = useState('');
  const cartCount = cart.data?.length ?? 0;
  const displayName = String(me?.full_name ?? '').trim() || 'Tài khoản';
  const avatarUrl = (me as { avatar_url?: string | null } | undefined)?.avatar_url;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full pt-3 sm:pt-4 pb-3 px-4 sm:px-8 pointer-events-none flex justify-center">
      {/* Protective top blur & dark gradient so scrolled content never peeks above the floating pill */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[76px] sm:h-[84px] bg-gradient-to-b from-[#0b0f0d]/95 via-[#0b0f0d]/78 to-transparent backdrop-blur-md"
        style={{
          WebkitMaskImage: 'linear-gradient(to bottom, black 58%, transparent 100%)',
          maskImage: 'linear-gradient(to bottom, black 58%, transparent 100%)',
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 pointer-events-auto w-full max-w-[1440px] h-[72px] sm:h-[80px] px-6 sm:px-8 rounded-full border border-white/15 bg-gradient-to-b from-white/[0.10] via-transparent to-transparent bg-[#161b14]/92 backdrop-blur-2xl shadow-[0_22px_55px_rgba(6,9,6,0.6),inset_0_1px_0_rgba(255,255,255,0.2)] flex items-center justify-between gap-4 transition-all duration-300">
        
        {/* Brand Monogram & Name */}
        <BrandLogo className="pl-1" />

        {/* Center Nav Pills */}
        {!minimal && (
          <nav className="hidden min-[1180px]:flex shrink-0 items-center gap-1.5 bg-black/30 px-3 py-1.5 rounded-full border border-white/10 shadow-inner" aria-label="Điều hướng chính">
            {NAV.filter(([, , key]) => key !== 'policy' || !me).map(([to, label, key]) => {
              const isCurrent = active === key;
              return (
                <Link
                  key={key}
                  to={to}
                  current={isCurrent}
                  className={`whitespace-nowrap px-5 py-2.5 rounded-full text-xs font-medium tracking-wider transition-all duration-200 ${
                    isCurrent
                      ? 'bg-gradient-to-b from-[#d6b68a] to-[#b39260] text-[#1a1e17] shadow-md font-bold'
                      : 'text-white/75 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right Search Bar & Actions */}
        <div className="ml-auto flex items-center gap-2 shrink-0">
          {!minimal && (
            <>
              {/* Prominent, Refined Glassmorphic Search Bar */}
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (q.trim()) go('catalog?q=' + encodeURIComponent(q.trim()));
                }}
                className={`relative hidden items-center ${active === 'catalog' ? '' : 'min-[1400px]:flex'}`}
              >
                <div className="relative flex items-center bg-black/40 hover:bg-black/55 border border-white/15 focus-within:border-[#c3a47b] focus-within:ring-2 focus-within:ring-[#c3a47b]/30 rounded-full h-12 pl-4 pr-3 transition-all duration-200 w-40 lg:w-44 xl:w-60 shadow-inner">
                  <Icon name="search" className="text-[#c3a47b] text-[20px] mr-2.5 shrink-0" />
                  <input
                    aria-label="Tìm kiếm sản phẩm"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Tìm sản phẩm, phiên đấu giá…"
                    className="w-full bg-transparent text-xs text-white placeholder:text-white/45 focus:outline-none font-normal"
                  />
                  {q && (
                    <button
                      type="button"
                      onClick={() => setQ('')}
                      className="text-white/40 hover:text-white/80 p-0.5 mr-1.5 transition-colors"
                      aria-label="Xóa từ khóa"
                    >
                      <Icon name="close" className="text-[16px]" />
                    </button>
                  )}
                </div>
              </form>

              {/* Mobile Search Icon */}
              <Link
                to="catalog"
                ariaLabel="Tìm kiếm"
                className={`w-11 h-11 ${active === 'catalog' ? 'hidden' : 'min-[1400px]:hidden'} rounded-full bg-white/5 hover:bg-white/15 text-white/80 hover:text-white flex items-center justify-center border border-white/10 transition-colors`}
              >
                <Icon name="search" className="text-[20px]" />
              </Link>

              {/* Wallet Shortcut */}
              {can('WALLET.VIEW') && (
                <Link
                  to="wallet"
                  ariaLabel="Ví của tôi"
                  className="w-11 h-11 sm:hidden rounded-full bg-white/5 hover:bg-white/15 text-white/80 hover:text-white flex items-center justify-center border border-white/10 transition-colors"
                >
                  <Icon name="account_balance_wallet" className="text-[20px]" />
                </Link>
              )}

              {/* Cart */}
              {buyer && (
                <Link
                  to="cart"
                  ariaLabel={`Giỏ hàng, ${cartCount} sản phẩm`}
                  className="relative w-11 h-11 rounded-full bg-white/5 hover:bg-white/15 text-white/80 hover:text-white flex items-center justify-center border border-white/10 transition-colors"
                >
                  <span data-cart-target className="inline-flex"><Icon name="shopping_bag" className="text-[20px]" /></span>
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#c3a47b] text-[#1c2019] text-[10px] font-bold flex items-center justify-center shadow-md">
                      {cartCount}
                    </span>
                  )}
                </Link>
              )}

              {/* Notifications */}
              {me && <WalletChip />}
              {me && <NotificationBell />}
            </>
          )}

          {/* User Profile / Login */}
          {me ? (
            <div className="flex shrink-0 items-center gap-2 border-l border-white/10 pl-2">
              <UserNavPill
                to={homeFor(me.role, sellerReady)}
                name={displayName}
                avatarUrl={avatarUrl}
              />
              <LogoutButton />
            </div>
          ) : (
            <Link
              to="login"
              className="sylva-btn-liquid !h-11 !px-6 text-xs"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
