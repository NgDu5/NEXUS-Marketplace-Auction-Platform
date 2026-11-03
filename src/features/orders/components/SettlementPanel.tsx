import type { OrderDetail } from '../types';
import { vnd } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { Icon } from '../../../shared/ui/Icon';

export function SettlementPanel({ o, goods }: { o: OrderDetail; goods: bigint }) {
  return (
        <section className="rounded-xl bg-surface-container-low p-6"><div className="flex items-center justify-between mb-4"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="account_balance" className="text-primary" />Bảng quyết toán tài chính</h2>{o.paid_at ? <Badge value="PAID" /> : <Badge value={o.status} />}</div>
          <dl className="flex flex-col gap-2 font-body-md text-body-md"><div className="flex justify-between"><dt className="text-on-surface-variant">{o.source === 'AUCTION' ? 'Giá chốt thắng' : 'Tiền hàng gốc (snapshot)'}</dt><dd className="tabular-nums">{vnd(goods)}</dd></div><div className="flex justify-between"><dt className="text-on-surface-variant">Cước vận chuyển mô phỏng</dt><dd className="tabular-nums">{vnd(o.shipping_fee)}</dd></div></dl>
          <div className="mt-4 pt-4 border-t border-outline-variant/30 flex items-baseline justify-between"><div><p className="font-label-lg text-label-lg">Tổng tiền đơn</p><p className="font-label-sm text-label-sm text-outline">Bất biến từ lúc tạo đơn</p></div><p className="font-headline-md text-headline-md text-primary tabular-nums">{vnd(o.total_amount)}</p></div>
        </section>
  );
}
