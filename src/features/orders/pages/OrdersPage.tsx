import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRoute } from '../../../shared/lib/router';
import { useSession } from '../../identity/hooks/useSession';
import { ordersQuery } from '../api';
import { OrderCard } from '../components/OrderCard';
import { OrderFilterBar } from '../components/OrderFilterBar';
import { OrderLedgerHeader } from '../components/OrderLedgerHeader';
import { filterOrders, orderTotals, viewFor } from '../model';
import type { OrderListView } from '../types';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function OrdersPage({ forceView, base = 'orders' }: { forceView?: OrderListView; base?: string }) {
  const { workspace } = useSession();
  const view = forceView ?? viewFor(workspace);
  const { query } = useRoute();
  const filter = query.get('status') ?? 'all';
  const [text, setText] = useState(query.get('q') ?? '');
  const orders = useQuery(ordersQuery(view, 5000));
  const all = useMemo(() => orders.data ?? [], [orders.data]);
  const list = filterOrders(all, filter, text);
  const { totalValue, awaiting, review } = orderTotals(all);
  const title = view === 'sell' ? 'Sổ đơn bán' : view === 'operations' ? 'Sổ đơn vận hành' : 'Sổ bộ giao dịch & đơn hàng';
  return <>
    <OrderLedgerHeader view={view} title={title} totalValue={totalValue} awaiting={awaiting} review={review} />
    <OrderFilterBar view={view} filter={filter} base={base} text={text} setText={setText} all={all} review={review} />
    <QueryState pending={orders.isPending} error={orders.error} empty={!list.length} emptyText="Không có đơn phù hợp bộ lọc.">
      <ul className="flex flex-col gap-6">{list.map((o) => <OrderCard key={o.id} o={o} view={view} />)}</ul>
      <p className="mt-6 rounded-lg bg-surface-container-low px-4 py-3 font-label-sm text-label-sm text-outline flex flex-wrap justify-between gap-2"><span className="flex items-center gap-2"><Icon name="verified" className="text-[16px] text-tertiary" />Thanh toán qua VNPAY sandbox hoặc ví thử nghiệm, vận chuyển mô phỏng — không có tiền thật.</span><span>Đang hiển thị {list.length}/{all.length} đơn (tối đa 100 gần nhất)</span></p>
    </QueryState>
  </>;
}
