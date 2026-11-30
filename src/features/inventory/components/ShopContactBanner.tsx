import { useQuery } from '@tanstack/react-query';
import { pickupQuery } from '../api';
import { Link } from '../../../shared/ui/Link';

/** A shop approved without an address cannot list anything until it has one, so every seller page says so. */
export function ShopContactBanner() {
  const addresses = useQuery(pickupQuery());
  if (!Array.isArray(addresses.data) || addresses.data.some((a) => a.is_active)) return null;
  return <div role="status" className="mb-6 flex flex-col gap-3 rounded-xl border border-primary/40 bg-primary/10 p-4 sm:flex-row sm:items-center sm:justify-between" data-testid="shop-contact-needed">
    <p className="font-body-md text-body-md text-on-surface"><strong className="text-primary">Còn một bước trước khi bán hàng.</strong> Nhập địa chỉ và số điện thoại cửa hàng; đơn vị vận chuyển lấy hàng tại đó.</p>
    <Link to="seller/pickup" className="nx-btn shrink-0">Nhập địa chỉ cửa hàng</Link>
  </div>;
}
