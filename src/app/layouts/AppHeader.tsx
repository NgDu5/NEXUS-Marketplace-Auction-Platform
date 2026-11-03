import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession, WORKSPACE_LABEL } from '../../features/identity/hooks/useSession';
import { homeFor, workspaceOfRole } from '../../features/identity/workspaces';
import { cartQuery } from '../../features/checkout/api';
import { NotificationBell } from '../../features/notifications/NotificationBell';
import { go } from '../../shared/lib/navigation';
import { Icon } from '../../shared/ui/Icon';
import { Link } from '../../shared/ui/Link';
import { BrandLogo } from './BrandLogo';
import { LogoutButton } from './common';

export type HeaderSection = 'home' | 'auctions' | 'catalog' | 'policy' | 'account';
const NAV: [string, string, HeaderSection][] = [['', 'Khám phá', 'home'], ['auctions', 'Phiên đấu giá', 'auctions'], ['catalog', 'Bộ sưu tập', 'catalog']];

export function AppHeader({ active, minimal = false }: { active?: HeaderSection; minimal?: boolean }) {
  const { me, can } = useSession();
  const buyer = can('CART.MANAGE');
  const cart = useQuery({ ...cartQuery(), enabled: !!me && buyer, staleTime: 15000 });
  const [q, setQ] = useState('');
  const cartCount = cart.data?.length ?? 0;
  const firstName = String(me?.full_name ?? '').split(' ').slice(-1)[0];
  const roleLabel = me ? WORKSPACE_LABEL[workspaceOfRole(me.role)] : '';
  return <header className="sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-surface-variant">
    <div className="max-w-[1240px] mx-auto px-gutter-mobile md:px-gutter min-h-16 md:min-h-20 py-2 flex flex-wrap items-center justify-between gap-x-gutter gap-y-2">
      <BrandLogo />
      {!minimal && <nav className="order-last w-full md:order-none md:w-auto flex items-center gap-margin-mobile overflow-x-auto" aria-label="Điều hướng chính">
        {NAV.map(([to, label, key]) => <Link key={key} to={to} current={active === key} className={active === key ? 'whitespace-nowrap transition-colors py-space-sm text-primary font-bold font-label-lg text-label-lg' : 'whitespace-nowrap font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors py-space-sm'}>{label}</Link>)}
      </nav>}
      <div className="flex items-center gap-space-md shrink-0">
        {minimal ? <Link to="catalog" className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors flex items-center gap-space-xs"><Icon name="storefront" className="text-[16px]" />Về sàn</Link> : <>
          <form className="relative hidden lg:block" role="search" onSubmit={(e) => { e.preventDefault(); go('catalog?q=' + encodeURIComponent(q)); }}>
            <Icon name="search" className="absolute left-space-md top-1/2 -translate-y-1/2 text-outline text-[18px]" />
            <input aria-label="Tìm kiếm hiện vật" value={q} onChange={(e) => setQ(e.target.value)} className="w-44 2xl:w-56 pl-9 pr-space-md py-1.5 bg-surface-container-low border border-surface-variant rounded text-on-surface placeholder:text-outline font-body-sm text-body-sm focus:outline-none focus:border-primary" placeholder="Tìm kiếm tác phẩm..." type="search" />
          </form>
          <div className="flex items-center gap-space-xs">
            <Link to="catalog" ariaLabel="Tìm kiếm hiện vật" className="w-11 h-11 lg:hidden inline-flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary transition-colors"><Icon name="search" className="text-[22px]" /></Link>
            {can('WALLET.VIEW') && <Link to="wallet" ariaLabel="Ví của tôi" className="w-11 h-11 inline-flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary transition-colors"><Icon name="account_balance_wallet" className="text-[22px]" /></Link>}
            {buyer && <Link to="cart" ariaLabel={`Giỏ hàng, ${cartCount} sản phẩm`} className="relative w-11 h-11 inline-flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"><Icon name="shopping_bag" className="text-[22px]" />{cartCount > 0 && <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm flex items-center justify-center">{cartCount}</span>}</Link>}
            {me && <NotificationBell />}
          </div>
          <div className="h-6 w-px bg-surface-variant mx-space-xs hidden sm:block" />
          {me ? <div className="flex items-center gap-2">
            <Link to={homeFor(me.role, me.seller_approved)} className="flex items-center gap-space-md bg-surface-container-low border border-surface-variant rounded-full py-1 pl-1 pr-3 hover:border-primary/50 transition-colors" ariaLabel={`Tài khoản ${me.full_name}, ${roleLabel}`}>
              <img className="w-8 h-8 rounded-full object-cover shrink-0" src="/assets/stitch/avatar.svg" alt="" />
              <div className="hidden md:flex flex-col text-left leading-tight">
                <span className="font-label-md text-label-md text-on-surface font-medium truncate max-w-[120px]">{firstName}</span>
                <span className="mt-0.5 px-1.5 bg-secondary-container/60 text-secondary font-label-sm text-label-sm rounded-[2px] w-fit">{roleLabel}</span>
              </div>
            </Link>
            <LogoutButton compact />
          </div> : <Link to="login" className="inline-flex items-center gap-2 px-4 h-10 rounded bg-primary text-on-primary font-label-lg text-label-lg hover:bg-primary-container transition-colors">Đăng nhập</Link>}
        </>}
      </div>
    </div>
  </header>;
}
