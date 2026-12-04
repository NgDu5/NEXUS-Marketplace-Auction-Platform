import type { Movement, Reservation } from '../types';
import { time } from '../../../shared/lib/format';
import { labels } from '../../../shared/lib/labels';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { isHiddenPage } from '../../../shared/lib/hiddenPages';

export function AdjustmentAside({ id, movements, holds, live }: {
  id: string; movements: { data: Movement[] | undefined; isPending: boolean; error: Error | null }; holds: { isPending: boolean; error: Error | null }; live: readonly Reservation[];
}) {
  return (
    <aside className="xl:col-span-4 xl:row-span-2 flex flex-col gap-6">
      <section className="rounded-xl bg-surface-container-low p-5"><div className="flex items-center justify-between mb-3"><h2 className="font-headline-sm text-headline-sm">Thay đổi gần đây</h2></div>
        <QueryState pending={movements.isPending} error={movements.error} empty={!movements.data?.length}><ul className="flex flex-col gap-2">{movements.data?.slice(0, 6).map((m) => <li key={m.id} className="rounded-lg bg-surface-container p-3"><div className="flex items-center justify-between"><span className="font-label-md text-label-md">{labels[m.kind] ?? m.kind}</span><span className={`nx-chip ${m.delta_on_hand > 0 ? 'bg-tertiary/10 text-tertiary' : m.delta_on_hand < 0 ? 'bg-error-container/30 text-error' : 'bg-secondary-container/40 text-secondary'}`}>{m.delta_on_hand ? `${m.delta_on_hand > 0 ? '+' : ''}${m.delta_on_hand} tồn thực tế` : `${m.delta_reserved > 0 ? '+' : ''}${m.delta_reserved} đang giữ`}</span></div><p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{m.reason}</p><p className="font-mono text-[11px] text-outline">{time(m.occurred_at)}</p></li>)}</ul></QueryState>
        {!isHiddenPage('seller/inventory/ledger') && <Link to={'seller/inventory/ledger?product=' + id} className="mt-3 inline-flex items-center gap-1 font-label-md text-label-md text-primary">Xem toàn bộ lịch sử tồn kho<Icon name="arrow_forward" className="text-[16px]" /></Link>}</section>
      <section className="rounded-xl bg-surface-container-low p-5" aria-label="Đơn đang giữ hàng"><div className="flex items-center justify-between gap-2"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="lock" className="text-primary" />Đơn đang giữ hàng</h2><span className="nx-chip bg-secondary-container/50 text-secondary">{live.length}</span></div>
        <QueryState pending={holds.isPending} error={holds.error} empty={!live.length} emptyText="Không có đơn hoặc phiên nào đang giữ hàng của sản phẩm này."><ul className="mt-3 flex flex-col gap-2">{live.map((h) => <li key={h.id} className="rounded-lg bg-surface-container p-3 font-body-sm text-body-sm"><div className="flex items-center justify-between gap-2">{h.order_id ? <Link to={'seller/orders/' + h.order_id} className="font-label-lg text-label-lg text-primary hover:underline">{h.order_number}</Link> : <Link to={'auctions/' + h.auction_id} className="font-label-lg text-label-lg text-secondary hover:underline">Phiên {(h.auction_id ?? '').slice(0, 8)}</Link>}<span className="tabular-nums">× {h.quantity}</span></div><p className="text-on-surface-variant">{h.auction_id && !h.order_id ? 'Giữ suốt phiên đấu giá' : h.status === 'CONFIRMED' ? 'Đã thanh toán, chờ bàn giao' : 'Chờ thanh toán'}</p></li>)}</ul></QueryState>
        </section>
    </aside>
  );
}
