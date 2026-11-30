import { useSession } from '../../identity/hooks/useSession';
import type { OrderDetail } from '../../orders/types';
import { LabelRequest } from './LabelRequest';
import { ShipmentJourney } from './ShipmentJourney';
import { ShipmentWaybill } from './ShipmentWaybill';
import { Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function ShipmentPanel({ order, seller, ops }: { order: OrderDetail; seller: boolean; ops: boolean }) {
  const { can } = useSession();
  const ship = order.shipment;
  const reviewHold = order.payment_review_status === 'REQUIRED';
  const ready = (order.status === 'PAID' || order.status === 'PREPARING') && !reviewHold;
  const updater = can('SHIPPING.UPDATE_STATUS');
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-5" data-testid="shipment-panel">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="local_shipping" className="text-primary" />Điều phối vận chuyển & bàn giao</h2><span className="nx-chip bg-tertiary/10 text-tertiary"><span className="w-1.5 h-1.5 rounded-full bg-tertiary" />{ship?.carrier_code === 'GHN' ? 'Giao Hàng Nhanh' : 'Vận chuyển'}</span></div>
    {reviewHold && <Notice tone="error" title="Bàn giao bị chặn">Đơn cần đối soát thanh toán; không chuẩn bị/tạo vận đơn/bàn giao cho đến khi xử lý ngoài hệ thống.</Notice>}
    {!ship && <LabelRequest order={order} seller={seller} ops={ops} ready={ready} reviewHold={reviewHold} updater={updater} />}
    {ship && <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <ShipmentWaybill order={order} ship={ship} updater={updater} retryScope={ready && (seller || ops) && can('SHIPPING.CREATE_SHIPMENT') ? (seller ? 'seller' : 'operations') : null} />
      <ShipmentJourney orderId={order.id} ship={ship} updater={updater} />
    </div>}
  </section>;
}
