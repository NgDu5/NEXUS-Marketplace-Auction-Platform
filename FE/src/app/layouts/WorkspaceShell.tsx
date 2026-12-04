import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { useMediaQuery, useModalDialog } from '../../shared/hooks/useDialog';
import { useRoute } from '../../shared/lib/router';
import { useSession, type Workspace } from '../../features/identity/hooks/useSession';
import { activeNavItem, NAV, type NavItem } from './nav';
import { LogoutButton } from './common';
import { BrandLogo } from './BrandLogo';
import { UserNavPill } from './UserNavPill';
import { NotificationBell } from '../../features/notifications/NotificationBell';
import { WalletChip } from '../../features/wallet/components/WalletChip';
import { Icon } from '../../shared/ui/Icon';
import { Link } from '../../shared/ui/Link';
import { AmbientBackground } from './AmbientBackground';
import { ShopContactBanner } from '../../features/inventory/components/ShopContactBanner';

export function WorkspaceShell({ workspace, children }: { workspace: Workspace; children: ReactNode }) {
  const { me, can, sellerReady } = useSession();
  const { path, query } = useRoute();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusedInside, setFocusedInside] = useState(false);
  const [suppressedBySelect, setSuppressedBySelect] = useState(false);
  const desktop = useMediaQuery('(min-width: 1024px)');
  const drawer = !desktop;
  const asideRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLElement | null>(null);
  const close = useCallback(() => setOpen(false), []);
  const modal = drawer && open;
  useModalDialog(modal, close, asideRef, menuButton);
  const [wasDesktop, setWasDesktop] = useState(desktop);
  if (wasDesktop !== desktop) {
    setWasDesktop(desktop);
    if (desktop) setOpen(false);
  }

  const config = NAV[workspace];
  const visible = useCallback(
    (i: NavItem) => (!i.need || i.need.some(can)) && !(i.pendingOnly && sellerReady),
    [can, sellerReady],
  );
  const visibleGroups = useMemo(
    () => config.groups.map((g) => ({ ...g, items: g.items.filter(visible) })).filter((g) => g.items.length > 0),
    [config.groups, visible],
  );

  // One entry only: the best match among the entries this user can see.
  const current = useMemo(() => activeNavItem(visibleGroups, path, query), [visibleGroups, path, query]);
  const activeGroupTitle = useMemo(
    () => visibleGroups.find((g) => current && g.items.includes(current))?.title ?? visibleGroups[0]?.title ?? '',
    [visibleGroups, current],
  );

  // Track user-toggled accordion overrides; active group stays open by default until toggled.
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const isExpanded = drawer ? open : hovered || focusedInside;

  const toggleGroup = (title: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [title]: !(prev[title] ?? (title === activeGroupTitle)),
    }));
  };

  const aside = (
    <aside
      ref={asideRef}
      id="workspace-drawer"
      tabIndex={-1}
      inert={drawer && !open}
      aria-hidden={drawer && !open ? true : undefined}
      {...(modal
        ? { role: 'dialog', 'aria-modal': true, 'aria-label': 'Menu không gian làm việc' }
        : { 'aria-label': 'Điều hướng không gian làm việc' })}
      onMouseEnter={() => { if (!drawer && !suppressedBySelect) setHovered(true); }}
      onMouseLeave={() => {
        if (!drawer) {
          setHovered(false);
          setSuppressedBySelect(false);
        }
      }}
      onFocus={() => {
        if (!drawer && !suppressedBySelect) setFocusedInside(true);
      }}
      onBlur={(e) => {
        if (!drawer && !e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocusedInside(false);
        }
      }}
      onClick={(e) => {
        const link = (e.target as HTMLElement).closest('a');
        if (link) {
          setOpen(false);
          if (!drawer) {
            link.blur();
            setHovered(false);
            setFocusedInside(false);
            setSuppressedBySelect(true);
          }
        }
      }}
      style={
        !drawer
          ? {
              backgroundColor: isExpanded ? 'rgba(14, 19, 16, 0.68)' : 'rgba(15, 20, 17, 0.65)',
              backdropFilter: 'blur(24px) saturate(140%)',
              WebkitBackdropFilter: 'blur(24px) saturate(140%)',
            }
          : undefined
      }
      className={`fixed z-50 flex flex-col transition-[width,transform,background-color,box-shadow] duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none focus:outline-none ${
        drawer
          ? `left-0 top-0 h-full w-72 border-r border-[#D4B483]/15 bg-[#0E1411]/95 backdrop-blur-xl shadow-[0_1px_16px_rgba(0,0,0,0.55)] ${open ? 'translate-x-0' : '-translate-x-full'} ${!open ? 'invisible' : ''}`
          : `nx-floating-dock left-4 top-[96px] h-fit max-h-[calc(100vh-128px)] rounded-[24px] border border-[#D4B483]/20 py-4 shadow-2xl ${
              isExpanded ? 'w-[280px] shadow-[0_28px_72px_rgba(0,0,0,0.72)]' : 'w-[64px]'
            }`
      }`}
    >
      {/* Mobile drawer top bar only; desktop logo lives in the fixed Top Header */}
      {drawer && (
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#D4B483]/10 px-4">
          <BrandLogo className="h-8" />
          <button
            type="button"
            onClick={close}
            className="-mr-2 rounded-lg p-2 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
            aria-label="Đóng menu"
          >
            <Icon name="close" />
          </button>
        </div>
      )}

      {/* Navigation area: always top-aligned inside the Floating Dock */}
      <nav
        className={`flex flex-1 flex-col justify-start overflow-y-auto overflow-x-hidden no-scrollbar ${
          drawer ? 'gap-2 px-3 py-4' : !isExpanded ? 'gap-2.5 px-2' : 'gap-2 px-3'
        }`}
      >
        {visibleGroups.map((g) => {
          const isGroupActive = !!current && g.items.includes(current);
          const isDirect = g.direct || g.items.length === 1;
          const primaryItem = g.items[0];
          const groupOpen = isExpanded && (openGroups[g.title] ?? isGroupActive);

          // Collapsed Desktop Dock (64px): top-aligned group icon buttons with thin gold hairline.
          if (!drawer && !isExpanded) {
            const activeDirect = isDirect && current === primaryItem;
            return (
              <div key={g.title} className="flex w-full justify-center">
                <Link
                  to={primaryItem.to}
                  current={activeDirect}
                  ariaLabel={g.title}
                  className={`flex h-[42px] w-[42px] items-center justify-center rounded-xl border transition-all duration-200 ${
                    isGroupActive
                      ? 'border-[#D4B483]/60 bg-[#D4B483]/20 text-[#D4B483] shadow-[0_0_16px_rgba(212,180,131,0.22)]'
                      : 'border-[#D4B483]/20 bg-white/[0.03] text-white/70 hover:border-[#D4B483]/45 hover:bg-[#D4B483]/12 hover:text-[#DBC39C]'
                  }`}
                >
                  <Icon name={g.icon} className="text-[20px]" fill={isGroupActive} />
                </Link>
              </div>
            );
          }

          // Expanded Dock (280px) or Mobile Drawer: direct item OR accordion group without text truncation.
          if (isDirect && g.direct) {
            const active = current === primaryItem;
            return (
              <div key={g.title}>
                <Link
                  to={primaryItem.to}
                  current={active}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4B483] ${
                    active
                      ? 'border-[#D4B483]/45 bg-[#D4B483]/18 text-[#D4B483] font-semibold shadow-[0_0_18px_rgba(212,180,131,0.14)]'
                      : 'border-transparent text-white/85 hover:border-[#D4B483]/20 hover:bg-white/[0.06] hover:text-[#F4F5F1]'
                  }`}
                >
                  <Icon
                    name={primaryItem.icon}
                    className={`shrink-0 text-[20px] ${active ? 'text-[#D4B483]' : 'text-[#D4B483]/75'}`}
                    fill={active}
                  />
                  <span className="whitespace-nowrap font-label-lg text-label-lg">{g.title}</span>
                </Link>
              </div>
            );
          }

          return (
            <div key={g.title} className="rounded-xl border border-white/[0.06] bg-white/[0.03]">
              <button
                type="button"
                aria-expanded={groupOpen}
                onClick={() => toggleGroup(g.title)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  isGroupActive ? 'text-[#D4B483]' : 'text-white/82 hover:bg-white/[0.05] hover:text-[#F4F5F1]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon
                    name={g.icon}
                    className={`shrink-0 text-[19px] ${isGroupActive ? 'text-[#D4B483]' : 'text-[#D4B483]/70'}`}
                    fill={isGroupActive}
                  />
                  <span className="whitespace-nowrap text-[11.5px] font-semibold uppercase tracking-[0.04em]">
                    {g.title}
                  </span>
                </span>
                <Icon
                  name="expand_more"
                  className={`shrink-0 text-[18px] text-[#D4B483]/75 transition-transform duration-200 ${groupOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {groupOpen && (
                <div className="space-y-0.5 px-2 pb-2 pt-0.5">
                  {g.items.map((i) => {
                    const active = i === current;
                    return (
                      <Link
                        key={i.label}
                        to={i.to}
                        current={active}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4B483] ${
                          active
                            ? 'bg-[#D4B483]/20 text-[#DBC39C] font-semibold'
                            : 'text-white/75 hover:bg-white/[0.07] hover:text-white'
                        }`}
                      >
                        <Icon
                          name={i.icon}
                          className={`shrink-0 text-[18px] ${active ? 'text-[#D4B483]' : 'text-white/50'}`}
                          fill={active}
                        />
                        <span className="min-w-0 flex-1">{i.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Logout inside the Floating Dock, separated by a thin divider */}
      <div
        className={`shrink-0 border-t border-[#D4B483]/15 ${
          drawer ? 'px-3 py-3' : !isExpanded ? 'mt-3 px-2 pt-3' : 'mt-3 px-3 pt-3'
        }`}
      >
        <LogoutButton compact={!drawer && !isExpanded} />
      </div>
    </aside>
  );

  return (
    <div className="dark min-h-screen bg-[#0B0F0D] text-on-surface font-body-md text-body-md antialiased selection:bg-[#D4B483] selection:text-[#0B0F0D]">
      <AmbientBackground />
      {aside}
      {modal && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px] lg:hidden"
          onClick={close}
          data-testid="drawer-backdrop"
        />
      )}
      <div className="relative z-10 lg:pl-[96px]" inert={modal}>
        {/* Full-width Top Header holding BrandLogo + Navigation + User Wallet/Profile */}
        <header className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-[#D4B483]/12 bg-[#0B0F0D]/82 px-4 backdrop-blur-xl shadow-[0_1px_16px_rgba(0,0,0,0.4)] sm:px-6">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <button
              ref={(el) => { if (el) menuButton.current = el; }}
              type="button"
              className="-ml-2 rounded-lg p-2 text-on-surface-variant hover:bg-surface-container-high lg:hidden"
              aria-label="Mở menu"
              aria-expanded={modal}
              aria-controls="workspace-drawer"
              aria-haspopup="dialog"
              onClick={() => setOpen(true)}
            >
              <Icon name="menu" />
            </button>

            <BrandLogo className="h-8" />

            <span className="hidden h-5 w-px bg-[#D4B483]/20 sm:block" aria-hidden="true" />

            <Link to="" className="hidden items-center gap-1.5 font-label-md text-label-md text-on-surface-variant transition-colors hover:text-[#D4B483] sm:flex">
              <Icon name="storefront" className="text-[18px]" />
              Sàn NEXUS
            </Link>
            <Link to="auctions" className="hidden items-center gap-1.5 font-label-md text-label-md text-on-surface-variant transition-colors hover:text-[#D4B483] md:flex">
              <Icon name="gavel" className="text-[18px]" />
              Phiên đấu giá
            </Link>
            <Link to="catalog" className="hidden items-center gap-1.5 font-label-md text-label-md text-on-surface-variant transition-colors hover:text-[#D4B483] sm:flex">
              <Icon name="collections_bookmark" className="text-[18px]" />
              Bộ sưu tập
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <WalletChip />
            <NotificationBell />
            <UserNavPill
              to="profile"
              name={String(me?.full_name ?? '')}
              avatarUrl={(me as { avatar_url?: string | null } | undefined)?.avatar_url}
              ariaLabel="Hồ sơ"
            />
          </div>
        </header>

        <main className="min-h-screen pt-16">
          <div className="mx-auto max-w-[1440px] px-gutter-mobile py-space-xl md:px-gutter">
            {workspace === 'seller' && !sellerReady && (
              <div role="status" className="mb-6 rounded-xl border border-tertiary/30 bg-tertiary/10 p-4 font-body-md text-body-md text-on-surface">
                <strong className="text-tertiary">Tài khoản người bán đang chờ duyệt.</strong> Cho tới khi nhân viên duyệt hồ sơ, bạn chỉ quản lý được hồ sơ cá nhân và đơn đăng ký bán hàng; chưa thể đăng sản phẩm, mua hàng hay đấu giá.
              </div>
            )}
            {workspace === 'seller' && sellerReady && <ShopContactBanner />}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
