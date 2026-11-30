import { useState } from 'react';
import type { AuditEntry } from '../types';
import { time } from '../../../shared/lib/format';
import { actionLabels, labels } from '../../../shared/lib/labels';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

const stateLabel = (state: string | null) => state ? (labels[state] ?? state) : '—';

export function AuditChangePanel({ entry }: { entry: AuditEntry }) {
  const [copyMessage, setCopyMessage] = useState('');
  const refs = [
    ['Sản phẩm', entry.product_id], ['Thanh toán', entry.payment_id],
    ['Phiên đấu giá', entry.auction_id], ['Vận đơn', entry.shipment_id],
  ].filter(([, id]) => id);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(entry.id);
      setCopyMessage('Đã sao chép mã sự kiện.');
    } catch {
      setCopyMessage('Không sao chép tự động được. Có thể chọn và sao chép mã ở bên trên.');
    }
  };

  return <section className="rounded-xl bg-surface-container-low p-4 sm:p-5 space-y-4 min-w-0" aria-label="Chi tiết bản ghi">
    <div>
      <h2 className="font-headline-md text-headline-md">{actionLabels[entry.action] ?? entry.action}</h2>
      <p className="text-body-sm font-body-sm text-on-surface-variant break-words">Mã hành động: {entry.action}</p>
    </div>
    <dl className="space-y-3 font-body-sm text-body-sm">
      <div><dt className="text-on-surface-variant">Thời điểm</dt><dd><time dateTime={entry.occurred_at}>{time(entry.occurred_at)}</time></dd></div>
      <div><dt className="text-on-surface-variant">Tác nhân</dt><dd className="break-words" title={entry.actor_id ?? undefined}>{entry.actor_name ?? (entry.actor_id ? 'Mã …' + entry.actor_id.slice(-8) : 'Hệ thống')}</dd></div>
      {(entry.old_state || entry.new_state) && <div className="grid grid-cols-2 gap-3 rounded-lg bg-surface-container-lowest p-3" data-diff>
        <div><dt className="text-on-surface-variant">{entry.action === 'INVENTORY.ADJUSTED' ? 'Tồn trước' : 'Trạng thái trước'}</dt><dd className="break-words">{stateLabel(entry.old_state)}</dd></div>
        <div><dt className="text-on-surface-variant">{entry.action === 'INVENTORY.ADJUSTED' ? 'Tồn sau' : 'Trạng thái sau'}</dt><dd className="break-words">{stateLabel(entry.new_state)}</dd></div>
      </div>}
      {entry.reason && <div><dt className="text-on-surface-variant">Lý do</dt><dd className="whitespace-pre-wrap break-words">{entry.reason}</dd></div>}
      {entry.details && entry.details !== entry.reason && <div><dt className="text-on-surface-variant">Chi tiết</dt><dd className="whitespace-pre-wrap break-words">{entry.details}</dd></div>}
      {entry.order_id && <div><dt className="text-on-surface-variant">Đơn hàng</dt><dd><Link to={'operations/orders/' + entry.order_id} className="text-primary hover:underline">{entry.order_number ?? 'Mã …' + entry.order_id.slice(-8)}</Link></dd></div>}
      {refs.map(([label, id]) => <div key={label}><dt className="text-on-surface-variant">{label}</dt><dd className="break-all">{id}</dd></div>)}
      <div><dt className="text-on-surface-variant">Mã sự kiện</dt><dd className="font-mono break-all select-all">{entry.id}</dd></div>
    </dl>
    <button type="button" className="nx-btn-secondary min-h-11" onClick={() => void copy()}><Icon name="content_copy" className="text-[18px]" />Sao chép mã sự kiện</button>
    <p role="status" className="font-body-sm text-body-sm text-on-surface-variant empty:hidden">{copyMessage}</p>
  </section>;
}
