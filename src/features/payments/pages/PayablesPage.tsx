import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { allPayablesQuery, myPayablesQuery, type Payable } from '../payables';
import { big, time, vnd } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { OpsHeader } from '../../../shared/ui/OpsHeader';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

const STATUS: Record<string, string> = { PENDING: 'Đã ghi nhận (xem số dư)', PAID_OUT: 'Đã chi trả' };

function PayableList({ rows, admin }: { rows: readonly Payable[]; admin: boolean }) {
  return <ul className="flex flex-col gap-3" data-testid="payable-list">{rows.map((p) => <li key={p.id} className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-1.5" data-payable-order={p.order_number}>
    <div className="flex flex-wrap items-center gap-2"><strong className="font-headline-sm text-headline-sm tabular-nums">{vnd(p.net_amount)}</strong><Badge value={p.status} label={STATUS[p.status]} /><Link to={(admin ? 'operations/orders/' : 'seller/orders/') + p.order_id} className="text-primary hover:underline">Đơn #{p.order_number}</Link>{admin && <span className="nx-chip">{p.seller_name}</span>}</div>
    <dl className="flex flex-wrap gap-x-5 gap-y-1 font-body-sm text-body-sm text-on-surface-variant">
      <div className="flex gap-1.5"><dt>Tiền hàng</dt><dd className="tabular-nums">{vnd(p.goods_amount)}</dd></div>
      <div className="flex gap-1.5"><dt>Phí sàn</dt><dd className="tabular-nums">− {vnd(p.platform_fee)}</dd></div>
      {big(p.seller_shipping_discount ?? 0) > 0n && <div className="flex gap-1.5"><dt>Cửa hàng hỗ trợ vận chuyển</dt><dd className="tabular-nums">− {vnd(p.seller_shipping_discount)}</dd></div>}
    </dl>
    <p className="font-label-sm text-label-sm text-outline">Đủ điều kiện từ {time(p.eligible_at)}{p.paid_out_at ? ' • Chi trả ' + time(p.paid_out_at) + ' • Mã ' + p.payout_reference : ''}</p>
  </li>)}</ul>;
}

export function SellerPayablesPage() {
  const q = useQuery(myPayablesQuery());
  const rows = q.data ?? [];
  return <>
    <SellerHeader crumb="Công nợ & đối soát" title="Khoản thanh toán cho người bán" />
    <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">Khoản phải trả phát sinh khi đơn hoàn tất. Khi hết thời gian giữ tiền và đơn đã được xử lý đối soát hoặc khiếu nại nếu có, bạn có thể rút tiền ở trang <Link to="seller/funds" className="text-primary hover:underline">Số dư & rút tiền</Link>.</p>
    <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText="Chưa có khoản nào — cần có đơn hoàn tất."><PayableList rows={rows} admin={false} /></QueryState>
  </>;
}

export function AdminPayablesPage() {
  const [status, setStatus] = useState('PENDING');
  const q = useQuery(allPayablesQuery(status));
  const rows = q.data ?? [];
  return <>
    <OpsHeader title="Khoản phải trả người bán (chỉ xem)" lead="Phí sàn được chốt ở thời điểm đặt đơn. Admin không duyệt chi trả: người bán tự rút tiền khả dụng." />
    <div className="flex gap-2 mb-4" role="tablist">{[['PENDING', 'Chờ chi trả'], ['PAID_OUT', 'Đã chi trả'], ['', 'Tất cả']].map(([k, l]) => <button key={k || 'all'} type="button" role="tab" aria-selected={status === k} onClick={() => setStatus(k)} className={status === k ? 'nx-btn h-10' : 'nx-btn-secondary h-10'}>{l}</button>)}</div>
    <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText="Không có khoản nào."><PayableList rows={rows} admin /></QueryState>
  </>;
}
