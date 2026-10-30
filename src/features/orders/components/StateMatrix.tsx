import type { ReactNode } from 'react';
import { holdLabel, holdPhase, tileTone } from '../model';
import type { OrderDetail, PaymentAttempt, Shipment } from '../types';
import { labels } from '../../../shared/lib/labels';
import { Countdown } from '../../../shared/ui/Countdown';
import { Icon } from '../../../shared/ui/Icon';

export function StateMatrix({ o, pay, ship }: { o: OrderDetail; pay: PaymentAttempt | undefined; ship: Shipment | null }) {
  return (
    <section><h2 className="font-headline-sm text-headline-sm flex items-center gap-2 mb-3"><Icon name="hub" className="text-primary" />Trạng thái đơn</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Tile axis="Thương mại" value={labels[o.status]} code={o.status} icon="storefront" note={o.status === 'AWAITING_PAYMENT' ? <>Hạn: <Countdown deadline={o.payment_due_at} /></> : 'Theo vòng đời đơn'} />
        <Tile axis="Thanh toán" value={pay ? labels[pay.status] : 'Chưa có'} code={pay ? pay.status : 'NONE'} icon="payments" note={`${o.payments.length} lần thử`} />
        <Tile axis="Vận chuyển" value={ship ? labels[ship.delivery_status] : 'Chưa có vận đơn'} code={ship ? ship.delivery_status : 'NONE'} icon="local_shipping" note={ship ? `Vận đơn: ${labels[ship.request_status]}` : 'Một vận đơn mỗi đơn'} />
        <Tile axis="Giữ hàng" value={holdLabel[holdPhase(o.status)]} code={holdPhase(o.status)} icon="inventory_2" note="Seller tự giữ hàng" />
        <Tile axis="Đối soát tài chính" value={o.payment_review_status === 'REQUIRED' ? 'Cần đối soát' : 'Không có'} code={o.payment_review_status} icon="fact_check" note={o.payment_review_status === 'REQUIRED' ? 'Chặn bàn giao' : 'Không có bất thường'} />
        <Tile axis="Chứng từ" value={o.invoice ? 'Đã phát hành' : 'Chưa phát hành'} code={o.invoice ? 'COMPLETED' : 'NONE'} icon="receipt_long" note="Phát hành khi hoàn tất" />
      </div></section>
  );
}

function Tile({ axis, value, code, icon, note }: { axis: string; value?: string; code: string; icon: string; note: ReactNode }) {
  const tone = tileTone(code);
  return <div className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-1 min-h-[120px]" data-axis={axis}><div className="flex items-center justify-between font-label-sm text-label-sm uppercase text-outline">{axis}<Icon name={icon} className="text-[16px]" /></div><p className={`font-headline-sm text-headline-sm ${tone}`}>{value ?? code}</p><div className="font-body-sm text-body-sm text-on-surface-variant mt-auto">{note}</div></div>;
}
