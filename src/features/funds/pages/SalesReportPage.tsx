import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { REPORT_PAGE, salesReportQuery } from '../api';
import { BalancesGrid } from '../components/BalancesGrid';
import { MONEY_STATE_LABEL } from '../model';
import { time, vnd } from '../../../shared/lib/format';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

export function SalesReportPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);
  const q = useQuery(salesReportQuery(from, to, page));
  const r = q.data;
  const t = r?.totals;
  const pages = r ? Math.max(1, Math.ceil(r.total_rows / REPORT_PAGE)) : 1;
  return <>
    <SellerHeader crumb="Báo cáo bán hàng" title="Doanh thu & số dư" lead="Chỉ tính đơn đã thanh toán và chưa hủy. Đơn chưa trả tiền hoặc đã hủy không phải doanh thu." actions={<Link to="seller/funds" className="nx-btn-secondary h-10">Số dư & rút tiền</Link>} />
    <form className="flex flex-wrap items-end gap-3 mb-4" onSubmit={(e) => e.preventDefault()} aria-label="Chọn kỳ báo cáo">
      <label className="nx-label">Từ ngày<input type="date" className="nx-input h-11" value={from} max={to || undefined} onChange={(e) => { setFrom(e.target.value); setPage(0); }} /></label>
      <label className="nx-label">Đến ngày<input type="date" className="nx-input h-11" value={to} min={from || undefined} onChange={(e) => { setTo(e.target.value); setPage(0); }} /></label>
      <button type="button" className="nx-btn-ghost h-11" onClick={() => { setFrom(''); setTo(''); setPage(0); }}>30 ngày gần nhất</button>
    </form>
    <QueryState pending={q.isPending} error={q.error}>{r && t && <div className="flex flex-col gap-6">
      <p className="font-body-sm text-body-sm text-on-surface-variant" data-testid="report-period">Kỳ {r.from} → {r.to} ({r.timezone}, tính theo ngày thanh toán)</p>
      <section className="grid grid-cols-2 lg:grid-cols-6 gap-3" aria-label="Tổng kỳ" data-testid="report-totals">
        {([['Đơn', String(t.orders)], ['Sản phẩm bán', String(t.items_sold)], ['Tiền hàng', vnd(t.gross)], ['Phí sàn', vnd(t.fees)], ['Hoàn tiền', vnd(t.refunds)], ['Thực nhận', vnd(t.net)]] as const).map(([k, v]) => <div key={k} className="rounded-xl bg-surface-container-low p-4"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant">{k}</p><p className="font-headline-sm text-headline-sm tabular-nums">{v}</p></div>)}
      </section>
      <BalancesGrid funds={r.balances} />
      {r.rows.length === 0 ? <p className="rounded-xl bg-surface-container-low p-6 font-body-md text-body-md text-on-surface-variant">Không có đơn nào trong kỳ này.</p>
        : <div className="overflow-x-auto rounded-xl bg-surface-container-low p-4"><table className="nx-table w-full min-w-[820px]" data-testid="report-rows"><thead><tr><th>Đơn</th><th>Thanh toán</th><th>Sản phẩm</th><th className="text-right">Tiền hàng</th><th className="text-right">Phí sàn</th><th className="text-right">Hoàn</th><th className="text-right">Thực nhận</th><th>Tiền</th></tr></thead>
          <tbody>{r.rows.map((x) => <tr key={x.order_id}><td><Link to={'seller/orders/' + x.order_id} className="text-primary hover:underline">#{x.order_number}</Link></td><td className="whitespace-nowrap">{time(x.paid_at)}</td>
            <td>{x.items.map((i) => <div key={i.product_id}>{i.title} × {i.quantity}</div>)}</td><td className="text-right tabular-nums">{vnd(x.gross)}</td><td className="text-right tabular-nums">{vnd(x.fee)}</td><td className="text-right tabular-nums">{vnd(x.refund)}</td><td className="text-right tabular-nums font-semibold">{vnd(x.net)}</td><td>{MONEY_STATE_LABEL[x.money_state]}</td></tr>)}</tbody></table></div>}
      <div className="flex items-center justify-between"><button type="button" className="nx-btn-secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Trang trước</button><span className="font-label-sm text-label-sm text-outline">Trang {page + 1} / {pages} • {r.total_rows} đơn</span><button type="button" className="nx-btn-secondary" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Trang sau</button></div>
    </div>}</QueryState>
  </>;
}
