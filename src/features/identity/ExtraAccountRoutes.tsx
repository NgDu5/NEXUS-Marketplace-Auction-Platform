import { RegisterPage } from './RegisterPage';
import { SellerApplicationPage } from './SellerApplicationPage';
import { SupportReviewPage } from './SupportReviewPage';
import { AdminUsersPage } from './AdminUsersPage';
export function ExtraAccountRoutes({ path }: { path: string }) {
  if (path === 'register') {
    const seller = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('type') === 'seller';
    return <RegisterPage key={String(seller)} seller={seller} />;
  }
  if (path === 'seller-application') return <SellerApplicationPage />;
  if (path === 'operations/seller-applications') return <SupportReviewPage />;
  if (path === 'admin/users') return <AdminUsersPage />;
  return <section><h1>Chức năng đang chờ tích hợp</h1><p>Đường dẫn: {path}</p>
    <p>Quyền truy cập đã được xét; nghiệp vụ này chưa được đưa lên main trong gói hiện tại.</p>
  </section>;
}
