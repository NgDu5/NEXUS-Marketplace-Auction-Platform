import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { buyerCasesQuery, type CaseSummary } from '../api';
import { CaseCard } from '../components/CaseCard';
import { ordersQuery } from '../../orders/api';
import { orderStatusLabel } from '../../orders/model';
import type { OrderSummary } from '../../orders/types';
import { Badge } from '../../../shared/ui/Badge';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

/** What a buyer may ask for on an order that has no open case, by the state of the order. */
const OFFER: Partial<Record<OrderSummary['status'], { action: string; hint: string }>> = {
  AWAITING_PAYMENT: { action: 'Hủy đơn', hint: 'Chưa thanh toán: hủy ngay, không cần ai duyệt.' },
  PAID: { action: 'Yêu cầu hủy đơn', hint: 'Đã thanh toán, chưa bàn giao: người bán hoặc nhân viên xử lý, tiền hoàn về ví.' },
  PREPARING: { action: 'Yêu cầu hủy đơn', hint: 'Đã thanh toán, chưa bàn giao: người bán hoặc nhân viên xử lý, tiền hoàn về ví.' },
  IN_DELIVERY: { action: 'Khiếu nại', hint: 'Hàng đang trên đường: khiếu nại nếu có vấn đề.' },
  DELIVERED: { action: 'Khiếu nại', hint: 'Đã giao: khiếu nại kèm ảnh nếu hàng có vấn đề.' },
};

type Tab = 'open' | 'closed';

export function BuyerCasesPage() {
  const { me, can } = useSession();
  const q = useQuery(buyerCasesQuery(me?.id));
  const orders = useQuery({ ...ordersQuery('buy'), enabled: !!me?.id });
  const rows = q.data ?? [];
  const [tab, setTab] = useState<Tab>('open');
  const opened = rows.filter((c) => c.status !== 'RESOLVED'), closed = rows.filter((c) => c.status === 'RESOLVED');
  const shown = tab === 'open' ? opened : closed;
  const busy = new Set(opened.map((c) => c.order_id));
  const eligible = (orders.data ?? []).filter((o) => OFFER[o.status] && !busy.has(o.id));
  return <div className="space-y-6">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="space-y-1">
        <h1 className="font-headline-lg text-headline-lg">Khiếu nại, hủy đơn và hoàn tiền</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">Gửi yêu cầu cho một đơn ở bên dưới, hoặc chọn hồ sơ để xem tiến độ và kết quả hoàn tiền.</p>
      </div>
      <Link to="orders" className="nx-btn-secondary">Đơn hàng của tôi</Link>
    </header>

    {can('CASE.OPEN') && <section aria-labelledby="new-request" className="rounded-xl bg-surface-container-low p-5 space-y-3" data-testid="eligible-orders">
      <h2 id="new-request" className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="add_circle" className="text-primary" />Gửi yêu cầu mới</h2>
      <QueryState pending={orders.isPending} error={orders.error} empty={!eligible.length} emptyText="Không có đơn nào có thể hủy hoặc khiếu nại lúc này. Đơn đã hoàn tất hoặc đã đóng thì không gửi thêm yêu cầu được.">
        <ul className="grid grid-cols-1 lg:grid-cols-2 gap-3">{eligible.slice(0, 8).map((o) => <li key={o.id} className="rounded-lg bg-surface-container p-3 flex flex-wrap items-center gap-x-3 gap-y-2" data-order={o.order_number}>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2"><strong>#{o.order_number}</strong><Badge value={o.status} label={orderStatusLabel(o.status)} /></p>
            <p className="font-body-sm text-body-sm truncate">{o.first_title ?? 'Đơn hàng'}</p>
            <p className="font-body-sm text-body-sm text-outline">{OFFER[o.status]!.hint}</p>
          </div>
          <Link to={'orders/' + o.id} className="nx-btn h-10 px-4 shrink-0">{OFFER[o.status]!.action}</Link>
        </li>)}</ul>
        {eligible.length > 8 && <p className="font-body-sm text-body-sm text-outline">Còn {eligible.length - 8} đơn nữa: mở Đơn hàng của tôi để chọn.</p>}
      </QueryState>
    </section>}

    <section aria-labelledby="my-cases" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="my-cases" className="font-headline-sm text-headline-sm">Hồ sơ của tôi</h2>
        <div role="tablist" aria-label="Trạng thái hồ sơ" className="flex gap-2">{([['open', 'Đang xử lý', opened.length], ['closed', 'Đã đóng', closed.length]] as const).map(([key, label, n]) =>
          <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={tab === key ? 'nx-btn h-10' : 'nx-btn-secondary h-10'}>{label} ({n})</button>)}</div>
      </div>
      <QueryState pending={q.isPending} error={q.error} onRetry={() => void q.refetch()} empty={!shown.length}
        emptyText={rows.length ? (tab === 'open' ? 'Không có hồ sơ nào đang xử lý.' : 'Chưa có hồ sơ nào đã đóng.') : 'Các hồ sơ liên quan đến đơn của bạn sẽ xuất hiện tại đây.'}>
        <ul className="flex flex-col gap-3" data-testid="buyer-cases">
          {shown.map((c: CaseSummary) => <CaseCard key={c.id} c={c} viewer="buyer" can={can} showOrder />)}
        </ul>
      </QueryState>
    </section>
  </div>;
}
