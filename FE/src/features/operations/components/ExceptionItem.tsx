import { CASE_TYPE } from '../../aftersales/api';
import { relativeTime, time } from '../../../shared/lib/format';
import { withQuery } from '../../../shared/lib/router';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import type { ReconciliationReason, ReconciliationRow } from '../types';

const reasons: Record<ReconciliationReason, string> = {
  ...CASE_TYPE,
  PAYMENT_REVIEW: 'Cần đối soát thanh toán',
  PAYMENT_UNKNOWN: 'Chưa rõ kết quả thanh toán',
  LABEL_FAILED: 'Tạo vận đơn thất bại',
  LABEL_PENDING: 'Chờ xác nhận tạo vận đơn',
  DELIVERY_FAILED: 'Giao hàng thất bại',
  CARRIER_EXCEPTION: 'GHN báo bất thường',
  CARRIER_MISMATCH: 'Trạng thái GHN chưa khớp',
  HANDOFF_OVERDUE: 'Bàn giao hàng quá hạn',
};

export function ExceptionItem({ row, now }: { row: ReconciliationRow; now: number }) {
  const overdue = row.due_at && Date.parse(row.due_at) < now;
  const deadline = row.kind === 'payment' ? 'Hẹn đối soát' : row.kind === 'shipping' ? 'Hạn bàn giao' : 'Hạn xử lý';
  const provider = row.provider === 'VNPAY' || row.provider === 'GHN' ? row.provider : null;
  return <li className="grid gap-3 rounded-xl bg-surface-container-low p-4 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_auto] lg:items-center" data-exception={row.order_number}>
    <div className="min-w-0">
      <div className="mb-1.5 flex flex-wrap items-center gap-2">
        {provider && <span className="nx-chip">{provider}</span>}
        {overdue && <span className="nx-chip bg-error-container/30 text-error">Quá hạn</span>}
      </div>
      <h2 className="break-words font-label-lg text-label-lg">{reasons[row.reason]}</h2>
      <p className="break-words font-body-sm text-body-sm text-on-surface-variant">Đơn {row.order_number}</p>
    </div>
    <dl className="space-y-1 font-body-sm text-body-sm">
      <div className="flex flex-wrap gap-x-2"><dt className="text-on-surface-variant">Ghi nhận</dt><dd><time dateTime={row.since} title={time(row.since)}>{relativeTime(row.since, new Date(now).toISOString())}</time></dd></div>
      {row.due_at && <div className="flex flex-wrap gap-x-2"><dt className="text-on-surface-variant">{deadline}</dt><dd><time dateTime={row.due_at}>{time(row.due_at)}</time></dd></div>}
      {row.last_synced_at && <div className="flex flex-wrap gap-x-2"><dt className="text-on-surface-variant">Đồng bộ gần nhất</dt><dd><time dateTime={row.last_synced_at}>{time(row.last_synced_at)}</time></dd></div>}
    </dl>
    <div className="flex items-center sm:col-span-2 lg:col-span-1">
      {row.case_id
        ? <Link to={withQuery('operations/cases', { case: row.case_id })} className="nx-btn-secondary min-h-11"><Icon name="assignment" className="text-[18px]" />Xem hồ sơ</Link>
        : <Link to={'operations/orders/' + row.order_id} className="nx-btn-secondary min-h-11"><Icon name="manage_search" className="text-[18px]" />Xem đơn hàng</Link>}
    </div>
  </li>;
}
