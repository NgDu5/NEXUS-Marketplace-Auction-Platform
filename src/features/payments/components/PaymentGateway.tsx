import type { OrderDetail, PaymentAttempt } from '../../orders/types';
import { PaymentAttempts } from './PaymentAttempts';
import { vnd } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { Countdown } from '../../../shared/ui/Countdown';
import { Icon } from '../../../shared/ui/Icon';

export function PaymentGateway({ o, p, buyer }: { o: OrderDetail; p: PaymentAttempt | undefined; buyer: boolean }) {
  return (
    <section className="rounded-xl bg-surface-container-low p-6 md:p-8 mb-8">
      <div className="flex flex-col">
        <div className="rounded-xl bg-surface-container p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between"><p className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Chi tiết giao dịch</p>{o.status === 'AWAITING_PAYMENT' && <span className="font-label-sm text-label-sm text-tertiary flex items-center gap-1"><Icon name="lock" className="text-[14px]" />Hạn thanh toán <Countdown deadline={o.payment_due_at} /></span>}</div>
          <div className="rounded-lg bg-surface-container-lowest p-5 flex flex-wrap items-center justify-between gap-2"><span className="font-body-md text-body-md text-on-surface-variant">Tổng số tiền thanh toán:</span><span className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl text-primary tabular-nums whitespace-nowrap">{vnd(o.total_amount)}</span></div>
          <div className="rounded-lg bg-surface-container-low p-4 flex items-center gap-3"><Icon name="receipt_long" className="text-primary" /><div className="flex-1"><p className="font-label-lg text-label-lg">{o.order_number} • {o.seller_name_snapshot}</p><p className="font-body-sm text-body-sm text-on-surface-variant">{o.items.map((i) => i.product_title_snapshot).join(', ')}</p></div><div className="text-right"><p className="font-label-lg text-label-lg text-primary tabular-nums">{vnd(o.total_amount)}</p><Badge value={o.status} /></div></div>
          {p && <p className="font-label-sm text-label-sm text-outline flex items-center gap-2"><Icon name="key" className="text-[16px] text-tertiary" />Mã tham chiếu duy nhất: <span className="font-mono text-on-surface-variant">{p.merchant_reference}</span></p>}
          <PaymentAttempts order={o} buyer={buyer} />
        </div>
      </div>
    </section>
  );
}
