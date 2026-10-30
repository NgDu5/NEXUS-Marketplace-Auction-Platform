import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { orderQuery } from '../../orders/api';
import { latestPayment } from '../../orders/model';
import { PaymentGateway } from '../components/PaymentGateway';
import { PaymentHeader } from '../components/PaymentHeader';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function PaymentPage({ id }: { id: string }) {
  const { me } = useSession();
  const order = useQuery(orderQuery(id, 2000));
  const o = order.data;
  const p = o ? latestPayment(o) : undefined;
  const buyer = !!o && me?.id === o.buyer_id;
  return <QueryState pending={order.isPending} error={order.error}>{o && <>
    <div className="flex flex-wrap items-center gap-2 font-label-md text-label-md text-on-surface-variant mb-4"><Icon name="home" className="text-[18px]" />/<Link to="orders" className="text-primary hover:underline">Cổng người mua</Link>/<Link to={'orders/' + id} className="hover:text-primary">{o.order_number}</Link>/<span className="text-on-surface">Thanh toán</span></div>
    <PaymentHeader />
    <PaymentGateway o={o} p={p} buyer={buyer} />
  </>}</QueryState>;
}
