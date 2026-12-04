import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ordersQuery } from '../../orders/api';
import { FulfillmentKpis } from '../components/FulfillmentKpis';
import { PackingQueueHead, PackingQueueItem } from '../components/PackingQueueItem';
import { fulfillmentQueues } from '../model';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

export function FulfillmentPage() {
  const orders = useQuery(ordersQuery('sell', 15000));
  const all = orders.data ?? [];
  const { paid, preparing, shipping, queue, blocked } = fulfillmentQueues(all);
  const [tab, setTab] = useState<'pick' | 'ship' | null>(null);
  const stage = tab ?? (paid.length || !preparing.length ? 'pick' : 'ship');
  const shown = stage === 'pick' ? paid : preparing;
  return <>
    <SellerHeader crumb="Điều phối vận hành" title="Hàng chờ chuẩn bị & đóng gói" />
    <FulfillmentKpis paid={paid.length} preparing={preparing.length} shipping={shipping.length} />
    {blocked.length > 0 && <Notice tone="error" className="mb-6" title={`${blocked.length} đơn cần đối soát thanh toán`}>Các đơn này bị chặn chuẩn bị/bàn giao: {blocked.map((o) => <Link key={o.id} to={'seller/orders/' + o.id} className="text-primary hover:underline mr-2">{o.order_number}</Link>)}</Notice>}
    <div className="flex gap-2 overflow-x-auto mb-6 no-scrollbar" role="tablist">{([['pick', `Chờ lấy hàng (${paid.length})`], ['ship', `Đã đóng gói (${preparing.length})`]] as const).map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={stage === k} onClick={() => setTab(k)} className={`px-4 h-10 rounded-lg whitespace-nowrap font-label-md text-label-md ${stage === k ? 'bg-surface-container-high text-primary' : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'}`}>{l}</button>)}</div>
    <QueryState pending={orders.isPending} error={orders.error} empty={!queue.length} emptyText="Không có đơn nào đang chờ chuẩn bị.">
      {shown.length ? <div className="overflow-x-auto rounded-xl bg-surface-container-low"><table className="w-full text-left font-body-sm text-body-sm" data-testid={'stage-' + stage}><caption className="sr-only">{stage === 'pick' ? 'Đơn chờ lấy hàng' : 'Đơn đã đóng gói'}</caption><PackingQueueHead /><tbody>{shown.map((o) => <PackingQueueItem key={o.id} o={o} />)}</tbody></table></div>
        : <p className="rounded-xl bg-surface-container-low p-5 font-body-sm text-body-sm text-on-surface-variant">{stage === 'pick' ? 'Không còn đơn nào chờ lấy hàng.' : 'Chưa có đơn nào đã đóng gói.'}</p>}
    </QueryState>
  </>;
}
