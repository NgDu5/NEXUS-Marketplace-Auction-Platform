import type { OrderSummary } from '../../orders/types';
import { vnd } from '../../../shared/lib/format';

export function ShipmentKpis({ waiting, moving, delivered, row }: { waiting: number; moving: number; delivered: number; row: OrderSummary | undefined }) {
  return (
    <section className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6" aria-label="Chỉ số vận đơn">
      <div className="rounded-xl bg-surface-container-low p-5"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant">Chờ bưu tá tiếp nhận</p><p className="font-display-lg-mobile text-display-lg-mobile text-primary">{String(waiting).padStart(2, '0')}</p></div>
      <div className="rounded-xl bg-surface-container-low p-5"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant">Mốc bàn giao (handoff)</p><p className="font-display-lg-mobile text-display-lg-mobile">{String(moving).padStart(2, '0')}</p><p className="font-body-sm text-body-sm text-tertiary">Đã bàn giao / trung chuyển</p></div>
      <div className="rounded-xl bg-surface-container-low p-5"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant">Đã giao</p><p className="font-display-lg-mobile text-display-lg-mobile">{String(delivered).padStart(2, '0')}</p></div>
      <div className="rounded-xl bg-surface-container-low p-5"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant">Cước đã khóa (báo giá)</p><p className="font-headline-lg text-headline-lg text-primary tabular-nums">{row ? vnd(row.shipping_fee) : '—'}</p></div>
    </section>
  );
}
