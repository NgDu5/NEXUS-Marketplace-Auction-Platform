import { cancelOrder, orderEffects } from '../api';
import type { OrderDetail, PaymentAttempt } from '../types';
import { labels } from '../../../shared/lib/labels';
import { ActionButton } from '../../../shared/ui/Actions';
import { Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function CancelPanel({ o, id, buyer, mayCancel, cancelBlocked, unresolved }: { o: OrderDetail; id: string; buyer: boolean; mayCancel: boolean; cancelBlocked: boolean; unresolved: readonly PaymentAttempt[] }) {
  return (
    <section className="rounded-xl bg-surface-container-low p-6 border border-outline-variant/30" data-testid="cancel-panel" id="cancel-panel"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="cancel" className="text-error" />Hủy đơn chưa thanh toán</h2>
      {cancelBlocked ? <Notice tone="warn" className="mt-3" title="Chưa thể hủy">Có {unresolved.length} lần thanh toán ở trạng thái {unresolved.map((p) => labels[p.status]).join(', ')} — cần đối soát kết quả trước khi hủy hoặc nhả hàng.</Notice> : mayCancel && <div className="mt-4"><ActionButton refresh={orderEffects(id)} className="nx-btn-danger h-11" icon="cancel" confirm={`Hủy đơn ${o.order_number} và nhả hàng giữ?`} work={() => cancelOrder(id)}>{buyer ? 'Hủy đơn hàng' : 'Hủy đơn (vận hành)'}</ActionButton></div>}
      </section>
  );
}
