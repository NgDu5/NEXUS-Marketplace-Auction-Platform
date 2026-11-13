import type { OrderDetail, Shipment } from '../types';
import { Icon } from '../../../shared/ui/Icon';

export function AddressPanel({ o, ship }: { o: OrderDetail; ship: Shipment | null }) {
  return (
        <section className="rounded-xl bg-surface-container-low p-6"><div className="flex items-center justify-between mb-3"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="local_shipping" className="text-primary" />Thông tin giao nhận</h2></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><div className="rounded-lg bg-surface-container p-4"><p className="font-label-sm text-label-sm uppercase text-outline">Người nhận</p><p className="font-label-lg text-label-lg text-on-surface mt-1">{o.recipient_name} • {o.recipient_phone}</p><p className="font-body-sm text-body-sm text-on-surface-variant">{o.delivery_address}</p></div><div className="rounded-lg bg-surface-container p-4"><p className="font-label-sm text-label-sm uppercase text-outline">Lấy hàng tại</p><p className="font-label-lg text-label-lg text-on-surface mt-1">{o.pickup_contact_name_snapshot} • {o.pickup_contact_phone_snapshot}</p><p className="font-body-sm text-body-sm text-on-surface-variant">{o.pickup_address_snapshot}</p></div></div>
          <p className="mt-3 font-label-sm text-label-sm text-outline">{ship?.tracking_code ? <>Mã vận đơn: <span className="font-mono text-primary">{ship.tracking_code}</span>{ship.carrier_code === 'GHN' && <span className="block mt-1 font-label-sm text-label-sm text-on-surface-variant" data-testid="tracking-note">Dùng mã này để tra cứu đơn trực tiếp trên trang của Giao Hàng Nhanh.</span>}</> : 'Chưa có mã vận đơn.'}</p></section>
  );
}
