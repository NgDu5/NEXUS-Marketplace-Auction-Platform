import type { ReactNode } from 'react';
import {
  AdminUsersPage, LoginPage, ProfilePage, RegisterPage, SellerApplicationPage, SupportReviewPage,
  can, routeCapability, useSession,
} from '../features/identity';
import { AccountLayout } from '../layouts/AccountLayout';
import { AccessDenied } from '../shared/components/AccessDenied';
import { useHashLocation } from '../shared/hooks/useHashLocation';

/** Hash routing. The public home (`#/` or no hash) is `children`; every other screen is an account screen guarded by session and permission. */
export function AppRoutes({ children }: { children: ReactNode }) {
  const { path, params } = useHashLocation();
  const { profile, pending, error } = useSession();
  if (!path) return <><div className="identity-links"><a href="#/login">Đăng nhập</a> · <a href="#/register">Đăng ký</a></div>{children}</>;
  if (path === 'register') {
    const seller = params.get('type') === 'seller';
    return <main className="identity"><RegisterPage key={String(seller)} seller={seller} /></main>;
  }
  if (path === 'login') return <main className="identity"><LoginPage /></main>;
  if (pending) return <main className="identity">Đang tải tài khoản…</main>;
  if (!profile) return <main className="identity"><p role="alert">{error || 'Vui lòng đăng nhập để tiếp tục.'}</p><a href="#/login">Đăng nhập</a></main>;
  const capability = routeCapability(path);
  const denied = capability && !can(profile, capability);
  return <AccountLayout>
    {denied ? <AccessDenied message="Tài khoản hiện tại không được sử dụng chức năng này." /> : accountPage(path)}
  </AccountLayout>;
}

function accountPage(path: string) {
  if (path === 'profile') return <ProfilePage />;
  if (path === 'seller-application') return <SellerApplicationPage />;
  if (path === 'operations/seller-applications') return <SupportReviewPage />;
  if (path === 'admin/users') return <AdminUsersPage />;
  return <section><h1>Chức năng đang chờ tích hợp</h1><p>Đường dẫn: {path}</p>
    <p>Quyền truy cập đã được xét; nghiệp vụ này chưa được đưa lên main trong gói hiện tại.</p>
  </section>;
}
