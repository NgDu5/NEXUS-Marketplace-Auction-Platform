import { useState, type ReactNode } from 'react';
import { can, useSession } from '../features/identity';

/** The signed-in account shell: identity header with sign-out, role-based navigation, error banner and the page area. */
export function AccountLayout({ children }: { children: ReactNode }) {
  const { profile, error, logout } = useSession();
  const [actionError, setActionError] = useState('');
  if (!profile) return null;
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
    <main>{children}</main>
  </div>;
}
