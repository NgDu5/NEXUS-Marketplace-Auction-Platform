import { useSession } from '../hooks/useSession';
import { AccountHeader } from '../components/AccountHeader';
import { PortalNav } from '../components/PortalNav';
import { ProfileForm } from '../components/ProfileForm';
import { ProfileSummary } from '../components/ProfileSummary';

export function ProfilePage() {
  const { me } = useSession();
  if (!me) return null;
  return <>
    <AccountHeader crumb="Hồ sơ cá nhân" title={me.role === 'BUYER' ? 'Hồ sơ nhà sưu tập' : 'Hồ sơ tài khoản'} />
    <PortalNav current="profile" />
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <ProfileSummary me={me} />
      <ProfileForm me={me} />
    </div>
  </>;
}
