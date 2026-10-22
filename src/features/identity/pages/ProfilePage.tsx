import { useSession } from '../hooks/useSession';

export function ProfilePage() {
  const { profile, refresh } = useSession();
  if (!profile) return null;
  return <section><h1>Hồ sơ tài khoản</h1><p>{profile.email}</p><p>Vai trò: {profile.role}</p>
    {profile.role === 'SELLER' && !profile.seller_approved && <p role="status">Hồ sơ đang chờ duyệt. Công cụ bán hàng chưa được mở.</p>}
    <button onClick={() => { void refresh(); }}>Tải lại quyền</button></section>;
}
