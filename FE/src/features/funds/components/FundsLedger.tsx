import type { FundsLedgerLine } from '../types';
import { LEDGER_LABEL } from '../model';
import { time, vnd } from '../../../shared/lib/format';
import { Link } from '../../../shared/ui/Link';

export function FundsLedger({ rows }: { rows: readonly FundsLedgerLine[] }) {
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" aria-labelledby="funds-ledger-h">
    <h2 id="funds-ledger-h" className="font-headline-sm text-headline-sm">Sổ cái tiền người bán</h2>
    {rows.length === 0 ? <p className="font-body-md text-body-md text-on-surface-variant">Chưa có biến động nào. Tiền chỉ vào số dư khả dụng khi đơn hoàn tất.</p>
      : <div className="overflow-x-auto"><table className="nx-table w-full min-w-[640px]" data-testid="funds-ledger"><thead><tr><th>Thời gian</th><th>Biến động</th><th>Đơn hàng</th><th className="text-right">Số tiền</th><th className="text-right">Khả dụng sau</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id}><td className="whitespace-nowrap">{time(r.created_at)}</td><td>{LEDGER_LABEL[r.entry_type] ?? r.entry_type}</td>
          <td>{r.order_id ? <Link to={'seller/orders/' + r.order_id} className="text-primary hover:underline">Xem đơn</Link> : '—'}</td><td className="text-right tabular-nums">{vnd(r.amount)}</td><td className="text-right tabular-nums">{vnd(r.available_after)}</td></tr>)}</tbody></table></div>}
  </section>;
}
