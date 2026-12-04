import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { orderQuery } from '../api';
import { backTo, goodsAmount, latestPayment, unresolvedPayments } from '../model';

export function useOrderView(id: string) {
  const { me, can, workspace } = useSession();
  const order = useQuery(orderQuery(id, 10000));
  const o = order.data;
  const buyer = !!o && me?.id === o.buyer_id;
  const seller = !!o && me?.id === o.seller_id;
  const ops = can('PAYMENT.REVIEW') || can('AUDIT_LOG.VIEW');
  const canTimeline = can('EVENT_LOG.VIEW') && (workspace === 'operations' || workspace === 'admin' || (!buyer && !seller));
  const ship = o?.shipment ?? null;
  const pay = o ? latestPayment(o) : undefined;
  const unresolved = o ? unresolvedPayments(o) : [];
  const mayCancel = !!o && can('ORDER.CANCEL') && (buyer || ops) && o.status === 'AWAITING_PAYMENT';
  const cancelBlocked = unresolved.length > 0;
  const goods = o ? goodsAmount(o) : 0n;
  return { order, o, buyer, seller, ops, canTimeline, ship, pay, unresolved, mayCancel, cancelBlocked, goods, back: backTo(workspace) };
}

export type OrderView = ReturnType<typeof useOrderView>;
