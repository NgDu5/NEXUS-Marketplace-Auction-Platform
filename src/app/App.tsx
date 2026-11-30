import { Suspense, useEffect } from 'react';
import { useRoute } from '../shared/lib/router';
import { useSession } from '../features/identity/hooks/useSession';
import { DesignGalleryPage, DesignPreviewPage, SupportWidget } from './lazy';
import { allowed, resolveRoute } from './routes';
import { PublicShell } from './layouts/PublicShell';
import { WorkspaceShell } from './layouts/WorkspaceShell';
import { AnnouncementTicker } from '../features/notifications/AnnouncementTicker';
import { ErrorMessage } from '../shared/ui/Feedback';
import { Icon } from '../shared/ui/Icon';
import { Link } from '../shared/ui/Link';

const Loading = () => <div role="status" className="dark min-h-[40vh] bg-surface flex items-center justify-center gap-2 text-on-surface-variant font-body-sm text-body-sm"><span className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />Đang tải…</div>;

function NotFound({ reason, detail = 'Tài khoản của bạn không có quyền mở trang này.', icon = 'lock' }: { reason: string; detail?: string; icon?: string }) {
  return <div className="py-20 text-center flex flex-col items-center gap-4"><Icon name={icon} className="text-[40px] text-outline" /><h1 className="font-headline-md text-headline-md">{reason}</h1><p className="text-on-surface-variant max-w-md">{detail}</p><Link to="" className="nx-btn h-10">Về trang chủ</Link></div>;
}

const BRAND_TITLE = 'NEXUS Living Vault';

const PUBLIC_TITLES: Record<string, string> = {
  login: 'Đăng nhập',
  register: 'Đăng ký',
  'forgot-password': 'Quên mật khẩu',
  catalog: 'Bộ sưu tập',
  auctions: 'Phiên đấu giá',
  products: 'Chi tiết hiện vật',
  shops: 'Cửa hàng',
  'recently-viewed': 'Đã xem gần đây',
  'payment-return': 'Kết quả thanh toán',
  policies: 'Chính sách và quy định',
};

export function App() {
  const route = useRoute();
  const { signed, me, pending, error, can, workspace } = useSession();
  const def = resolveRoute(route.parts);
  const resolved = def?.kind === 'private' ? def : null;
  const pageTitle = resolved?.title ?? (route.parts[0] ? PUBLIC_TITLES[route.parts[0]] : undefined);
  useEffect(() => {
    if (def?.kind === 'preview') return;
    document.title = pageTitle ? `${pageTitle} — ${BRAND_TITLE}` : BRAND_TITLE;
  }, [def?.kind, pageTitle]);
  const support = me && can('CHAT.SUPPORT') && route.parts[0] !== 'messages'
    ? <Suspense fallback={null}><SupportWidget key={me.id} account={me.id} aboveCheckoutBar={route.parts[0] === 'cart' || route.parts[0] === 'checkout'} /></Suspense> : null;

  if (def?.kind === 'preview') return <Suspense fallback={<Loading />}>{def.id ? <DesignPreviewPage id={def.id} /> : <DesignGalleryPage />}</Suspense>;
  if (def?.kind === 'bare') return <>{def.element}</>;
  if (def?.kind === 'public') return <><AnnouncementTicker /><PublicShell active={def.section}>{def.element}</PublicShell>{support}</>;
  if (!resolved) return <><AnnouncementTicker /><PublicShell><NotFound reason="Không tìm thấy trang" icon="search_off" detail="Đường dẫn này không tồn tại hoặc đã được chuyển đi." /></PublicShell></>;
  if (!signed) { window.location.replace('#/login?next=' + encodeURIComponent(route.path)); return null; }
  if (pending) return <div className="dark min-h-screen bg-surface flex items-center justify-center text-on-surface-variant" role="status">Đang xác thực phiên…</div>;
  if (!me) return <PublicShell><div className="max-w-md mx-auto py-20 flex flex-col gap-4 text-center"><ErrorMessage error={error} /><p>Phiên đã hết hạn hoặc bị thu hồi. Vui lòng đăng nhập lại.</p><Link to={'login?next=' + encodeURIComponent(route.path)} className="nx-btn h-11">Đăng nhập</Link></div></PublicShell>;
  const ok = allowed(resolved, can);
  return <><AnnouncementTicker /><WorkspaceShell workspace={workspace ?? 'buyer'}><Suspense fallback={<Loading />}>{ok ? resolved.element : <NotFound reason="Không có quyền truy cập trang này" />}</Suspense></WorkspaceShell>{support}</>;
}
