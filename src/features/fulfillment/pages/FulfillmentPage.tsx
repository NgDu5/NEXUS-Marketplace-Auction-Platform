import { useQuery } from '@tanstack/react-query';
import { ordersQuery } from '../../orders/api';
import { FulfillmentKpis } from '../components/FulfillmentKpis';
import { PackingQueueItem } from '../components/PackingQueueItem';
import { fulfillmentQueues } from '../model';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

export function FulfillmentPage() {
  const orders = useQuery(ordersQuery('sell', 4000));
  const all = orders.data ?? [];
  const { paid, preparing, shipping, queue, blocked } = fulfillmentQueues(all);
  return <>
    <SellerHeader crumb="Điều phối vận hành" title="Hàng chờ chuẩn bị & đóng gói" actions={<span className="rounded-lg bg-surface-container-low px-4 py-2 font-label-md text-label-md flex items-center gap-2"><Icon name="schedule" className="text-primary" />Đồng hồ UTC+7 · làm mới 4 giây</span>} />
    <FulfillmentKpis paid={paid.length} preparing={preparing.length} shipping={shipping.length} />
    {blocked.length > 0 && <Notice tone="error" className="mb-6" title={`${blocked.length} đơn cần đối soát thanh toán`}>Các đơn này bị chặn chuẩn bị/bàn giao: {blocked.map((o) => <Link key={o.id} to={'seller/orders/' + o.id} className="text-primary hover:underline mr-2">{o.order_number}</Link>)}</Notice>}
    <h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md flex items-center gap-2 mb-4"><span className="w-2 h-2 rounded-full bg-primary" />Lô đơn cần chuẩn bị xuất kho</h2>
    <QueryState pending={orders.isPending} error={orders.error} empty={!queue.length} emptyText="Không có đơn nào đang chờ chuẩn bị.">
      <ul className="flex flex-col gap-6">{queue.map((o) => <PackingQueueItem key={o.id} o={o} />)}</ul>
    </QueryState>
  </>;
}
