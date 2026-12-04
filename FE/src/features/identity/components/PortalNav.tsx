import { useSession } from '../hooks/useSession';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

type Section = 'profile' | 'addresses' | 'notifications' | 'seller-application' | 'security';
const PORTAL: [string, Section, string, string?][] = [
  ['Hồ sơ & Xác thực', 'profile', 'verified_user'], ['Sổ địa chỉ', 'addresses', 'home_pin', 'ADDRESS.MANAGE'], ['Thông báo', 'notifications', 'notifications'],
  ['Hồ sơ bán hàng', 'seller-application', 'storefront', 'SELLER_APPLICATION.SUBMIT'], ['Phiên đăng nhập & Bảo mật', 'security', 'devices'],
];
export function PortalNav({ current }: { current: Section }) {
  const { can, sellerReady } = useSession();
  // The seller application tab is only for a Seller who is still waiting for (or was refused) approval.
  return <nav aria-label="Cổng tài khoản cá nhân" className="rounded-xl bg-surface-container-low p-3 mb-6 flex flex-wrap gap-2">{PORTAL.filter(([, to, , need]) => (!need || can(need)) && !(to === 'seller-application' && sellerReady)).map(([label, to, icon]) => <Link key={to} to={to} current={to === current} className={`px-3 h-10 rounded-lg inline-flex items-center gap-2 font-label-md text-label-md ${to === current ? 'bg-primary text-on-primary' : 'bg-surface-container hover:bg-surface-container-high text-on-surface-variant'}`}><Icon name={icon} className="text-[18px]" />{label}</Link>)}</nav>;
}
