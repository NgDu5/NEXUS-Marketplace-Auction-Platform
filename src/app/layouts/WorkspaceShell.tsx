import { useCallback, useRef, useState, type ReactNode } from 'react';
import { useMediaQuery, useModalDialog } from '../../shared/hooks/useDialog';
import { useRoute } from '../../shared/lib/router';
import { useSession, WORKSPACE_LABEL, type Workspace } from '../../features/identity/hooks/useSession';
import { NAV, type NavItem } from './nav';
import { LogoutButton } from './common';
import { BrandLogo } from './BrandLogo';
import { NotificationBell } from '../../features/notifications/NotificationBell';
import { WalletChip } from '../../features/wallet/components/WalletChip';
import { Icon } from '../../shared/ui/Icon';
import { Link } from '../../shared/ui/Link';
import { AmbientBackground } from './AmbientBackground';

function isActive(item: NavItem, path: string) {
  if (!item.to) return false;
  const base = item.to.split('?')[0];
  if (path === base) return true;
  return (item.match ?? []).some((m) => path === m || path.startsWith(m + '/'));
}

export function WorkspaceShell({ workspace, children }: { workspace: Workspace; children: ReactNode }) {
  const { me, can, sellerReady } = useSession();
  const { path } = useRoute();
  const [open, setOpen] = useState(false);
  const desktop = useMediaQuery('(min-width: 1024px)');
  const drawer = !desktop;
  const asideRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLElement | null>(null);
  const close = useCallback(() => setOpen(false), []);
  const modal = drawer && open;
  useModalDialog(modal, close, asideRef, menuButton);
  const [wasDesktop, setWasDesktop] = useState(desktop);
  if (wasDesktop !== desktop) { setWasDesktop(desktop); if (desktop) setOpen(false); }
  const config = NAV[workspace];
  const visible = (i: NavItem) => !i.need || i.need.some(can);
  const aside = <aside ref={asideRef} id="workspace-drawer" tabIndex={-1} inert={drawer && !open} aria-hidden={drawer && !open ? true : undefined}
    {...(modal ? { role: 'dialog', 'aria-modal': true, 'aria-label': 'Menu không gian làm việc' } : { 'aria-label': 'Điều hướng không gian làm việc' })}
    className={`fixed left-0 top-0 h-full w-72 bg-surface-container-lowest z-50 flex flex-col shadow-[0_1px_8px_rgba(0,0,0,0.4)] transition-transform motion-reduce:transition-none lg:translate-x-0 focus:outline-none ${open ? 'translate-x-0' : '-translate-x-full'} ${drawer && !open ? 'invisible lg:visible' : ''}`}
    onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setOpen(false); }}>
    <div className="h-16 px-space-xl flex items-center justify-between bg-surface-container-low/40 shrink-0">
      <BrandLogo className="h-8" />
      {drawer && <button type="button" onClick={close} className="p-2 -mr-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface" aria-label="Đóng menu"><Icon name="close" /></button>}
    </div>
    <nav className="flex-1 overflow-y-auto px-space-md py-space-lg space-y-space-lg">
      {config.groups.map((g) => { const items = g.items.filter(visible); if (!items.length) return null; return <div key={g.title} className="space-y-space-xs">
        <div className="px-space-sm py-space-xs font-label-sm text-label-sm uppercase tracking-wider text-outline">{g.title}</div>
        {items.map((i) => { const active = isActive(i, path); 
          return <Link key={i.label} to={i.to} current={active} className={active ? 'flex items-center gap-space-md px-space-md py-space-sm rounded-lg bg-surface-container text-primary shadow-[inset_2px_0_0_0_#f3cf90]' : 'flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors'}>
            <Icon name={i.icon} className={`text-[20px] ${active ? 'text-primary' : 'text-outline'}`} fill={active} />
            <span className="flex-1 font-label-lg text-label-lg">{i.label}</span>
          </Link>; })}
      </div>; })}
    </nav>
    <div className="px-space-md pb-space-lg pt-space-md space-y-space-sm">
      <LogoutButton />
    </div>
  </aside>;
  return <div className="dark bg-transparent text-on-surface font-body-md text-body-md antialiased min-h-screen selection:bg-primary-container selection:text-on-primary-container">
    <AmbientBackground />
    {aside}
    {modal && <div aria-hidden="true" className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden" onClick={close} data-testid="drawer-backdrop" />}
    <div className="relative z-10 lg:pl-72" inert={modal}>
      <header className="fixed top-0 left-0 lg:left-72 right-0 h-16 bg-surface/85 backdrop-blur-xl z-30 flex items-center justify-between gap-3 px-gutter-mobile md:px-gutter shadow-[0_1px_8px_rgba(0,0,0,0.3)]">
        <div className="flex items-center gap-3 min-w-0">
          <button ref={(el) => { if (el) menuButton.current = el; }} type="button" className="lg:hidden p-2 -ml-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high" aria-label="Mở menu" aria-expanded={modal} aria-controls="workspace-drawer" aria-haspopup="dialog" onClick={() => setOpen(true)}><Icon name="menu" /></button>
          <Link to="" className="hidden sm:flex items-center gap-1.5 font-label-md text-label-md text-on-surface-variant hover:text-primary"><Icon name="storefront" className="text-[18px]" />Sàn NEXUS</Link>
          <Link to="auctions" className="hidden md:flex items-center gap-1.5 font-label-md text-label-md text-on-surface-variant hover:text-primary"><Icon name="gavel" className="text-[18px]" />Phiên đấu giá</Link>
        </div>
        <div className="flex items-center gap-3 sm:gap-5">
          <WalletChip />
          <NotificationBell />
          <Link to="profile" className="flex items-center gap-3" ariaLabel="Hồ sơ">
            <span className="hidden md:flex flex-col items-end leading-tight"><span className="font-label-lg text-label-lg text-on-surface font-semibold truncate max-w-[180px]">{String(me?.full_name ?? '')}</span><span className="font-label-sm text-label-sm text-primary uppercase">{WORKSPACE_LABEL[workspace]}</span></span>
            <img src="/assets/stitch/avatar.svg" alt="" className="w-9 h-9 rounded-full" />
          </Link>
        </div>
      </header>
      <main className="pt-16 min-h-screen"><div className="px-gutter-mobile md:px-gutter py-space-xl max-w-[1440px]">
        {workspace === 'seller' && !sellerReady && <div role="status" className="mb-6 rounded-xl bg-tertiary/10 border border-tertiary/30 p-4 font-body-md text-body-md text-on-surface"><strong className="text-tertiary">Tài khoản người bán đang chờ duyệt.</strong> Cho tới khi nhân viên duyệt hồ sơ, bạn chỉ quản lý được hồ sơ cá nhân và đơn đăng ký bán hàng; chưa thể đăng sản phẩm, mua hàng hay đấu giá.</div>}
        {children}</div></main>
    </div>
  </div>;
}
