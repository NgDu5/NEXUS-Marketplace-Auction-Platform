import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LEDGER_PAGE, ledgerQuery } from '../api';
import { SOURCE_FILTERS, SOURCE_LABEL } from '../model';
import { time, vnd } from '../../../shared/lib/format';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';

export function LedgerTable() {
  const [source, setSource] = useState('');
  const [page, setPage] = useState(0);
  const q = useQuery(ledgerQuery(source, page));
  const rows = q.data ?? [];
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" aria-labelledby="ledger-h">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="ledger-h" className="font-headline-sm text-headline-sm">Sổ giao dịch ví</h2>
      <div role="group" aria-label="Lọc theo loại giao dịch" className="flex flex-wrap gap-2">{SOURCE_FILTERS.map(([k, l]) => <button key={k || 'all'} type="button" aria-pressed={source === k} onClick={() => { setSource(k); setPage(0); }} className={source === k ? 'nx-btn h-9 px-3' : 'nx-btn-secondary h-9 px-3'}>{l}</button>)}</div>
    </div>
    <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText={page > 0 ? 'Hết trang.' : 'Chưa có giao dịch nào.'}>
      <div className="overflow-x-auto"><table className="nx-table w-full min-w-[640px]" data-testid="ledger-table"><thead><tr><th>Thời gian</th><th>Loại</th><th>Đơn hàng</th><th className="text-right">Số tiền</th><th className="text-right">Số dư sau</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id}><td className="whitespace-nowrap">{time(r.created_at)}</td><td>{SOURCE_LABEL[r.source]}</td><td>{r.order_id ? <Link to={'orders/' + r.order_id} className="text-primary hover:underline">#{r.order_number ?? r.order_id.slice(0, 8)}</Link> : '—'}</td>
          <td className={`text-right tabular-nums ${r.entry_type === 'CREDIT' ? 'text-tertiary' : 'text-error'}`}>{r.entry_type === 'CREDIT' ? '+' : '−'}{vnd(r.amount)}</td><td className="text-right tabular-nums">{vnd(r.balance_after)}</td></tr>)}</tbody></table></div>
      <div className="flex items-center justify-between"><button type="button" className="nx-btn-secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Trang trước</button><span className="font-label-sm text-label-sm text-outline">Trang {page + 1}</span><button type="button" className="nx-btn-secondary" disabled={rows.length < LEDGER_PAGE} onClick={() => setPage(page + 1)}>Trang sau</button></div>
    </QueryState>
  </section>;
}
