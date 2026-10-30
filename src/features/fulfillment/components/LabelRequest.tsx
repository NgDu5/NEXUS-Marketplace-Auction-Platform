import { useSession } from '../../identity/hooks/useSession';
import { orderEffects } from '../../orders/api';
import type { OrderDetail } from '../../orders/types';
import { createLabel, createLabelWithOutcome, prepareOrder } from '../api';
import { ActionButton } from '../../../shared/ui/Actions';

export function LabelRequest({ order, seller, ops, ready, reviewHold, updater }: { order: OrderDetail; seller: boolean; ops: boolean; ready: boolean; reviewHold: boolean; updater: boolean }) {
  const { can } = useSession();
  const id = order.id;
  return (
    <div className="flex flex-col gap-3">
      <p className="font-body-sm text-body-sm text-on-surface-variant">{order.status === 'AWAITING_PAYMENT' ? 'Chờ người mua thanh toán trước khi chuẩn bị.' : order.status === 'CANCELLED' ? 'Đơn đã hủy — không tạo vận đơn.' : 'Chưa có vận đơn. Mỗi đơn chỉ có một vận đơn; thử lại trả về cùng kết quả.'}</p>
      <div className="flex flex-wrap gap-2">
        {seller && can('ORDER.PREPARE') && order.status === 'PAID' && !reviewHold && <ActionButton refresh={orderEffects(id)} className="nx-btn-secondary h-10" icon="inventory" work={() => prepareOrder(id)}>Bắt đầu chuẩn bị</ActionButton>}
        {(seller || ops) && can('SHIPPING.CREATE_SHIPMENT') && ready && <ActionButton refresh={orderEffects(id)} className="nx-btn h-10" icon="add_box" work={() => createLabel(id, seller ? 'seller' : 'operations')}>Tạo vận đơn mô phỏng</ActionButton>}
      </div>
      {ops && updater && ready && <details className="rounded-lg bg-surface-container p-3"><summary className="cursor-pointer font-label-md text-label-md text-on-surface-variant">Kịch bản ngoại lệ tạo vận đơn (vận hành)</summary><div className="flex flex-wrap gap-2 mt-3"><ActionButton refresh={orderEffects(id)} className="nx-btn-secondary h-9 px-3" work={() => createLabelWithOutcome(id, 'UNKNOWN')}>Tạo vận đơn — mất kết quả</ActionButton><ActionButton refresh={orderEffects(id)} className="nx-btn-secondary h-9 px-3" work={() => createLabelWithOutcome(id, 'FAILED')}>Tạo vận đơn — thất bại</ActionButton></div></details>}
    </div>
  );
}
