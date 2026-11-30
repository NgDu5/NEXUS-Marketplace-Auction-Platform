import { useRoute } from '../../../shared/lib/router';
import { useSession } from '../../identity/hooks/useSession';
import { OrderCasesPanel } from '../../aftersales/components/OrderCasesPanel';
import { OrderEvidencePanel } from '../../program/components/OrderEvidencePanel';
import { PaymentReviewPanel } from '../../payments/components/PaymentReviewPanel';
import { PaymentAttempts } from '../../payments/components/PaymentAttempts';
import { ShipmentPanel } from '../../fulfillment/components/ShipmentPanel';
import { OrderReviewPanel } from '../../reputation/components/OrderReviewPanel';
import { AddressPanel } from '../components/AddressPanel';
import { CancelPanel } from '../components/CancelPanel';
import { DerivedTimeline, Timeline } from '../components/OrderTimeline';
import { OrderHeader } from '../components/OrderHeader';
import { OrderSnapshot } from '../components/OrderSnapshot';
import { ReceiptPanel } from '../components/ReceiptPanel';
import { SettlementPanel } from '../components/SettlementPanel';
import { StateMatrix } from '../components/StateMatrix';
import { useOrderView } from '../hooks/useOrderView';
import { time } from '../../../shared/lib/format';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { OrderDossierPanel } from '../../catalog/components/DossierPanel';

export function OrderPage({ id }: { id: string }) {
  const view = useOrderView(id);
  const { query } = useRoute();
  const { can } = useSession();
  const { order, o, buyer, seller, ops, canTimeline, ship, pay, unresolved, mayCancel, cancelBlocked, goods, back } = view;
  return <QueryState pending={order.isPending} error={order.error}>{o && <div className="flex flex-col gap-6">
    {query.get('recovered') === '1' && <Notice tone="ok" title="Đã khôi phục kết quả đặt đơn">Đơn của bạn đã được ghi nhận trước đó và không bị tạo trùng.</Notice>}
    <OrderHeader o={o} id={id} back={back} buyer={buyer} mayCancel={mayCancel} />
    {o.payment_review_status === 'REQUIRED' && <Notice tone="error" title="Đã ghi nhận vấn đề thanh toán — cần đối soát">{o.payment_review_reason}. Hàng vẫn được giữ, không bàn giao và không tạo lần thu mới. Hệ thống không tự hoàn tiền; Support đối soát ngoài hệ thống.</Notice>}
    <ReceiptPanel o={o} buyer={buyer} seller={seller} mayConfirm={can('ORDER.VIEW')} />
    <StateMatrix o={o} pay={pay} ship={ship} />
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-7 flex flex-col gap-6">
        <OrderSnapshot o={o} />
        <OrderDossierPanel id={id} />
        <AddressPanel o={o} ship={ship} />
      </div>
      <div className="xl:col-span-5 flex flex-col gap-6">
        <SettlementPanel o={o} goods={goods} />
        <section className="rounded-xl bg-surface-container-low p-6" aria-labelledby="pay-h"><h2 id="pay-h" className="font-headline-sm text-headline-sm flex items-center gap-2 mb-3"><Icon name="credit_card" className="text-primary" />Thông tin thanh toán</h2><PaymentAttempts order={o} buyer={buyer} /></section>
      </div>
    </div>
    {/* the seller handles shipments on their own page; here the panel appears only when the label needs them (refused or unanswered) */}
    {(ops || (ship && (!seller || ship.request_status !== 'SUCCEEDED'))) && <ShipmentPanel order={o} seller={seller} ops={ops} />}
    {(buyer || seller || ops) && o.status !== 'AWAITING_PAYMENT' && o.status !== 'CANCELLED' && <OrderEvidencePanel orderId={o.id} status={o.status} buyer={buyer} seller={seller} />}
    {ops && can('PAYMENT.REVIEW') && !buyer && !seller && o.payment_review_status === 'REQUIRED' && <PaymentReviewPanel orderId={o.id} />}
    {(buyer || seller) && <OrderCasesPanel o={o} buyer={buyer} seller={seller} />}
    {(buyer || seller) && o.status === 'COMPLETED' && <OrderReviewPanel key={o.id} order={o} buyer={buyer} />}
    {(mayCancel || (buyer && o.status === 'AWAITING_PAYMENT')) && <CancelPanel o={o} id={id} buyer={buyer} mayCancel={mayCancel} cancelBlocked={cancelBlocked} unresolved={unresolved} />}
    {o.status === 'CANCELLED' && <Notice tone="info" title="Đơn đã hủy">{o.cancel_reason} · {time(o.cancelled_at)}. Hàng giữ đã được nhả về khả dụng.</Notice>}
    {canTimeline ? <Timeline id={id} /> : <DerivedTimeline o={o} ship={ship} />}
  </div>}</QueryState>;
}
