import { orderEffects } from '../../orders/api';
import type { OrderDetail, Shipment } from '../../orders/types';
import { reconcileLabel } from '../api';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { Notice } from '../../../shared/ui/Feedback';

export function ShipmentWaybill({ order, ship, updater }: { order: OrderDetail; ship: Shipment; updater: boolean }) {
  return (
    <div className="rounded-xl bg-surface-container p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between"><span className="px-2 py-1 rounded bg-primary text-on-primary font-label-md text-label-md font-bold">SIM</span><span className="font-label-sm text-label-sm uppercase text-tertiary">Phiếu gửi mô phỏng</span></div>
      <div className="rounded-lg bg-surface-container-lowest p-4 text-center"><div className="h-12 mx-auto max-w-[240px] bg-[repeating-linear-gradient(90deg,#f3cf90_0_2px,transparent_2px_5px,#f3cf90_5px_6px,transparent_6px_9px)] opacity-80" aria-hidden /><p className="font-mono text-primary mt-2 tracking-widest">{ship.tracking_code || 'CHƯA CÓ MÃ'}</p><p className="font-label-sm text-label-sm text-outline">Tham chiếu yêu cầu {ship.request_reference.slice(0, 20)}…</p></div>
      <div className="grid grid-cols-2 gap-3 font-body-sm text-body-sm"><div className="rounded-lg bg-surface-container-low p-3"><p className="font-label-sm text-label-sm uppercase text-primary">Người gửi</p><p className="text-on-surface">{order.pickup_contact_name_snapshot}</p><p className="text-on-surface-variant">{order.pickup_address_snapshot}</p></div><div className="rounded-lg bg-surface-container-low p-3"><p className="font-label-sm text-label-sm uppercase text-primary">Người nhận</p><p className="text-on-surface">{order.recipient_name}</p><p className="text-on-surface-variant">{order.delivery_address}</p></div></div>
      <div className="flex items-center gap-2"><span className="font-label-sm text-label-sm text-outline">Yêu cầu vận đơn:</span><Badge value={ship.request_status} /><span className="font-label-sm text-label-sm text-outline">Giao hàng:</span><Badge value={ship.delivery_status} /></div>
      {ship.request_status !== 'SUCCEEDED' && <Notice tone={ship.request_status === 'FAILED' ? 'error' : 'warn'} title={ship.request_status === 'UNKNOWN' ? 'Kết quả tạo vận đơn chưa rõ' : ship.request_status === 'FAILED' ? 'Tạo vận đơn thất bại' : 'Đang chờ kết quả'}>Truy vấn lại cùng tham chiếu — không tạo vận đơn thứ hai.{updater && <span className="flex flex-wrap gap-2 mt-2"><ActionButton refresh={orderEffects(order.id)} className="nx-btn h-9 px-3" work={() => reconcileLabel(ship.id, 'SUCCEEDED')}>Đối soát: đã tạo</ActionButton><ActionButton refresh={orderEffects(order.id)} className="nx-btn-secondary h-9 px-3" work={() => reconcileLabel(ship.id, 'FAILED')}>Đối soát: thất bại</ActionButton></span>}</Notice>}
    </div>
  );
}
