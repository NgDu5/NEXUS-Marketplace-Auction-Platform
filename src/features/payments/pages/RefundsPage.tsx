import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { approveRefund, reconcileRefund, refundsQuery, reviewKeys, type RefundRow } from '../api';
import { orderEffects } from '../../orders/api';
import { time, vnd } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { OpsHeader } from '../../../shared/ui/OpsHeader';

const TABS: [string, string][] = [['REQUESTED', 'Chờ duyệt'], ['UNKNOWN', 'Chưa rõ kết quả'], ['SUCCEEDED', 'Đã hoàn'], ['FAILED', 'Thất bại'], ['', 'Tất cả']];
const STATUS: Record<string, string> = { REQUESTED: 'Chờ duyệt', PROCESSING: 'Đang xử lý', SUCCEEDED: 'Đã hoàn', FAILED: 'Thất bại', UNKNOWN: 'Chưa rõ' };

export function RefundsPage() {
  const [status, setStatus] = useState('REQUESTED');
  const q = useQuery(refundsQuery(status));
  const rows = q.data ?? [];
  return <>
    <OpsHeader title="Duyệt hoàn tiền" lead="Mỗi khoản hoàn được yêu cầu từ hồ sơ khiếu nại/hủy hoặc đối soát. Người yêu cầu không được tự duyệt. Cổng hoàn tiền là mô phỏng." />
    <div className="flex flex-wrap gap-2 mb-4" role="tablist">{TABS.map(([k, l]) => <button key={k || 'all'} type="button" role="tab" aria-selected={status === k} onClick={() => setStatus(k)} className={status === k ? 'nx-btn h-10' : 'nx-btn-secondary h-10'}>{l}</button>)}</div>
    <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText="Không có khoản hoàn nào.">
      <ul className="flex flex-col gap-3" data-testid="refund-list">{rows.map((r) => <RefundItem key={r.id} r={r} />)}</ul>
    </QueryState>
  </>;
}

function RefundItem({ r }: { r: RefundRow }) {
  const refresh = [reviewKeys.refunds, ...orderEffects(r.order_id)];
  return <li className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-2" data-refund-order={r.order_number}>
    <div className="flex flex-wrap items-center gap-2"><strong className="font-headline-sm text-headline-sm tabular-nums">{vnd(r.amount)}</strong><Badge value={r.status} label={STATUS[r.status]} /><Link to={'operations/orders/' + r.order_id} className="text-primary hover:underline">Đơn #{r.order_number}</Link><span className="nx-chip">{r.reason_code}</span></div>
    <p className="font-label-sm text-label-sm text-outline">Yêu cầu {time(r.requested_at)}{r.processed_at ? ' • Xử lý ' + time(r.processed_at) : ''}{r.failure_note ? ' • ' + r.failure_note : ''}</p>
    <div className="flex flex-wrap gap-2">
      {r.status === 'REQUESTED' && <ActionButton icon="check" refresh={refresh} work={() => approveRefund(r.id)} confirm="Duyệt và thực hiện hoàn tiền (mô phỏng)?" successText="Đã xử lý hoàn tiền.">Duyệt hoàn tiền</ActionButton>}
      {r.status === 'UNKNOWN' && <>
        <ActionButton refresh={refresh} work={() => reconcileRefund(r.id, 'SUCCEEDED')} successText={null}>Đối soát: đã hoàn</ActionButton>
        <ActionButton refresh={refresh} className="nx-btn-secondary" work={() => reconcileRefund(r.id, 'FAILED')} successText={null}>Đối soát: thất bại</ActionButton></>}
    </div>
  </li>;
}
