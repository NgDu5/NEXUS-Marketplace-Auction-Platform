import { orderEffects } from '../../orders/api';
import type { OrderDetail, Shipment } from '../../orders/types';
import { createLabel, reconcileLabel, type LabelScope } from '../api';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { Barcode } from '../../../shared/ui/Barcode';
import { Notice } from '../../../shared/ui/Feedback';

/** retryScope: who is looking and may ask the carrier again (null: nobody here may, for example the buyer). */
export function ShipmentWaybill({ order, ship, updater, retryScope = null }: { order: OrderDetail; ship: Shipment; updater: boolean; retryScope?: LabelScope | null }) {
  const ghn = ship.carrier_code === 'GHN';
  const failed = ship.request_status === 'FAILED';
  const unknown = ship.request_status === 'UNKNOWN';
  const again = retryScope && (failed || (ghn && unknown));
  return (
    <div className="rounded-xl bg-surface-container p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between"><span className="px-2 py-1 rounded bg-primary text-on-primary font-label-md text-label-md font-bold" data-testid="carrier-code">{ghn ? 'GHN' : 'VẬN ĐƠN'}</span><span className="font-label-sm text-label-sm uppercase text-tertiary">{ghn ? 'Vận đơn Giao Hàng Nhanh' : 'Phiếu gửi'}</span></div>
      {updater && <p className="font-label-sm text-label-sm text-outline" data-testid="request-reference">Tham chiếu yêu cầu {ship.request_reference.slice(0, 20)}…</p>}
      {ship.tracking_code && <div className="rounded-lg bg-surface-container-lowest p-4 text-center" data-testid="waybill-code">
        <Barcode value={ship.tracking_code} />
        <p className="font-mono text-primary mt-2 tracking-widest break-all">{ship.tracking_code}</p>
        {ghn && <p className="font-label-sm text-label-sm text-on-surface-variant mt-1">Mã tra cứu: dùng mã này để tra cứu đơn trực tiếp trên trang của Giao Hàng Nhanh.</p>}
      </div>}
      <div className="grid grid-cols-2 gap-3 font-body-sm text-body-sm"><div className="rounded-lg bg-surface-container-low p-3"><p className="font-label-sm text-label-sm uppercase text-primary">Người gửi</p><p className="text-on-surface">{order.pickup_contact_name_snapshot}</p><p className="text-on-surface-variant">{order.pickup_address_snapshot}</p></div><div className="rounded-lg bg-surface-container-low p-3"><p className="font-label-sm text-label-sm uppercase text-primary">Người nhận</p><p className="text-on-surface">{order.recipient_name}</p><p className="text-on-surface-variant">{order.delivery_address}</p></div></div>
      <div className="flex items-center gap-2"><span className="font-label-sm text-label-sm text-outline">Yêu cầu vận đơn:</span><Badge value={ship.request_status} /><span className="font-label-sm text-label-sm text-outline">Giao hàng:</span><Badge value={ship.delivery_status} /></div>
      {ship.request_status !== 'SUCCEEDED' && <Notice tone={failed ? 'error' : 'warn'} title={unknown ? 'Kết quả tạo vận đơn chưa rõ' : failed ? 'Tạo vận đơn thất bại' : 'Đang chờ kết quả'}>
        {failed && ship.failure_reason && <span className="block" data-testid="failure-reason">{ghn ? 'GHN trả lời: ' : ''}{ship.failure_reason}</span>}
        <span className="block">{failed
          ? retryScope === 'seller' ? 'Bạn có thể tạo lại vận đơn. Nếu vẫn không giao được tới địa chỉ này, người mua gửi "Yêu cầu hủy đơn" và bạn chấp nhận để tiền về ví người mua.'
            : retryScope ? 'Có thể tạo lại vận đơn. Mỗi đơn vẫn chỉ có một vận đơn.'
              : 'Người bán có thể tạo lại vận đơn. Đơn chưa bàn giao nên người mua vẫn gửi được yêu cầu hủy và nhận lại tiền vào ví.'
          : ghn ? 'GHN chưa trả lời. Hỏi lại dùng cùng mã tham chiếu nên không tạo vận đơn thứ hai.' : 'Truy vấn lại cùng tham chiếu — không tạo vận đơn thứ hai.'}</span>
        {again && <span className="flex flex-wrap gap-2 mt-2"><ActionButton refresh={orderEffects(order.id)} className="nx-btn h-9 px-3" icon="refresh" successText={null} work={() => createLabel(order.id, retryScope, ship.version)}>{failed ? 'Tạo lại vận đơn' : 'Hỏi lại GHN'}</ActionButton></span>}
        {/* the hand reconciliation exists only for the platform's own carrier simulator: GHN's answer is never typed in */}
        {updater && !ghn && <span className="flex flex-wrap gap-2 mt-2"><ActionButton refresh={orderEffects(order.id)} className="nx-btn h-9 px-3" work={() => reconcileLabel(ship.id, 'SUCCEEDED')}>Đối soát: đã tạo</ActionButton><ActionButton refresh={orderEffects(order.id)} className="nx-btn-secondary h-9 px-3" work={() => reconcileLabel(ship.id, 'FAILED')}>Đối soát: thất bại</ActionButton></span>}
      </Notice>}
    </div>
  );
}
