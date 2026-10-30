import type { OrderDetail, Shipment } from '../types';
import { Icon } from '../../../shared/ui/Icon';

export function AddressPanel({ o, ship }: { o: OrderDetail; ship: Shipment | null }) {
  return (
        <section className="rounded-xl bg-surface-container-low p-6"><div className="flex items-center justify-between mb-3"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="local_shipping" className="text-primary" />Địa chỉ nhận & điểm lấy hàng</h2><span className="font-label-md text-label-md text-tertiary">Carrier simulator</span></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><div className="rounded-lg bg-surface-container p-4"><p className="font-label-sm text-label-sm uppercase text-outline">Người nhận</p><p className="font-label-lg text-label-lg text-on-surface mt-1">{o.recipient_name} • {o.recipient_phone}</p><p className="font-body-sm text-body-sm text-on-surface-variant">{o.delivery_address}</p></div><div className="rounded-lg bg-surface-container p-4"><p className="font-label-sm text-label-sm uppercase text-outline">Lấy hàng tại</p><p className="font-label-lg text-label-lg text-on-surface mt-1">{o.pickup_contact_name_snapshot} • {o.pickup_contact_phone_snapshot}</p><p className="font-body-sm text-body-sm text-on-surface-variant">{o.pickup_address_snapshot}</p></div></div>
          <p className="mt-3 font-label-sm text-label-sm text-outline">Snapshot không đổi khi hồ sơ/địa chỉ hiện tại thay đổi. {ship?.tracking_code ? <>Mã vận đơn: <span className="font-mono text-primary">{ship.tracking_code}</span></> : 'Chưa có mã vận đơn.'}</p></section>
  );
}
