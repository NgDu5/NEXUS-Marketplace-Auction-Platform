import type { OrderDetail } from '../types';
import { vnd } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';

export function SettlementPanel({ o, goods }: { o: OrderDetail; goods: bigint }) {
  return (
        <section className="rounded-xl bg-surface-container-low p-6"><div className="flex items-center justify-between mb-4"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="account_balance" className="text-primary" />Tóm tắt thanh toán</h2></div>
          <dl className="flex flex-col gap-2 font-body-md text-body-md"><div className="flex justify-between"><dt className="text-on-surface-variant">{o.source === 'AUCTION' ? 'Giá chốt thắng' : 'Tiền hàng'}</dt><dd className="tabular-nums">{vnd(goods)}</dd></div><div className="flex justify-between"><dt className="text-on-surface-variant">Phí vận chuyển</dt><dd className="tabular-nums">{vnd(o.shipping_fee)}</dd></div></dl>
          <div className="mt-4 pt-4 border-t border-outline-variant/30 flex items-baseline justify-between"><div><p className="font-label-lg text-label-lg">Tổng tiền đơn</p></div><p className="font-headline-md text-headline-md text-primary tabular-nums">{vnd(o.total_amount)}</p></div>
        </section>
  );
}
