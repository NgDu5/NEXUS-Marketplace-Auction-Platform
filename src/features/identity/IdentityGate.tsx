import { useEffect, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import { SessionProvider } from './SessionProvider';
import { useSession } from './useSession';
import { can, landing, routeCapability } from './navigation';
import { ExtraAccountRoutes } from './ExtraAccountRoutes';
import './identity.css';

const subscribe = (change: () => void) => { window.addEventListener('hashchange', change); return () => window.removeEventListener('hashchange', change); };
const snapshot = () => window.location.hash;
export function IdentityGate({ children }: { children: ReactNode }) {
  return <SessionProvider><AccountRouter>{children}</AccountRouter></SessionProvider>;
}
function AccountRouter({ children }: { children: ReactNode }) {
  const hash = useSyncExternalStore(subscribe, snapshot);
  const path = hash.replace(/^#\/?/, '').split('?')[0];
  const { profile, pending, error, refresh, logout } = useSession();
  const [actionError, setActionError] = useState('');
  if (!path) return <><div className="identity-links"><a href="#/login">Đăng nhập</a> · <a href="#/register">Đăng ký</a></div>{children}</>;
  if (path === 'register') return <main className="identity"><ExtraAccountRoutes path={path} /></main>;
  if (path === 'login') return <main className="identity"><LoginPage /></main>;
  if (pending) return <main className="identity">Đang tải tài khoản…</main>;
  if (!profile) return <main className="identity"><p role="alert">{error || 'Vui lòng đăng nhập để tiếp tục.'}</p><a href="#/login">Đăng nhập</a></main>;
  const capability = routeCapability(path);
  const denied = capability && !can(profile, capability);
  return <div className="identity">
    <header><a href="#/">NEXUS</a><span>{profile.full_name} · {profile.role}</span><button onClick={() => { void logout().catch(e => setActionError(String(e))); }}>Đăng xuất</button></header>
    <nav aria-label="Tài khoản">
      <a href="#/profile">Hồ sơ</a>
      {profile.role === 'SELLER' && <a href="#/seller-application">Hồ sơ bán hàng</a>}
      {can(profile, 'PRODUCT.CREATE') && <a href="#/seller/products">Sản phẩm</a>}
      {can(profile, 'CART.MANAGE') && <a href="#/cart">Giỏ hàng</a>}
      {can(profile, 'WALLET.VIEW') && <a href="#/wallet">Ví</a>}
      {can(profile, 'SELLER_APPLICATION.REVIEW') && <a href="#/operations/seller-applications">Duyệt Seller</a>}
      {can(profile, 'USER.LIST') && <a href="#/admin/users">Người dùng</a>}
    </nav>
    {(error || actionError) && <p role="alert">{error || actionError}</p>}
    <main>
      {denied ? <section><h1>Không có quyền truy cập</h1><p>Tài khoản hiện tại không được sử dụng chức năng này.</p></section>
        : path === 'profile' ? <section><h1>Hồ sơ tài khoản</h1><p>{profile.email}</p><p>Vai trò: {profile.role}</p>
          {profile.role === 'SELLER' && !profile.seller_approved && <p role="status">Hồ sơ đang chờ duyệt. Công cụ bán hàng chưa được mở.</p>}
          <button onClick={() => { void refresh(); }}>Tải lại quyền</button></section>
        : <ExtraAccountRoutes path={path} />}
    </main>
  </div>;
}
function LoginPage() {
  const { profile, login } = useSession();
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { if (profile) window.location.hash = `#/${landing(profile)}`; }, [profile]);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget); setBusy(true); setError('');
    try { await login(String(form.get('email')), String(form.get('password'))); }
    catch (e) { setError(e instanceof Error ? e.message : 'Đăng nhập thất bại.'); }
    finally { setBusy(false); }
  };
  return <section><a href="#/">NEXUS</a><h1>Đăng nhập</h1><form onSubmit={submit}>
    <label>Email<input name="email" type="email" autoComplete="username" required /></label>
    <label>Mật khẩu<input name="password" type="password" autoComplete="current-password" required /></label>
    {error && <p role="alert">{error}</p>}<button disabled={busy}>{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</button>
  </form><p><a href="#/register">Đăng ký mua hàng</a> · <a href="#/register?type=seller">Đăng ký bán hàng</a></p></section>;
}
