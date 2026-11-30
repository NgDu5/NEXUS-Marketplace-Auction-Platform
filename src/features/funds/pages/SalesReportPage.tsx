import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { downloadSalesReport, REPORT_PAGE, salesReportQuery } from '../api';
import { BalancesGrid } from '../components/BalancesGrid';
import { currentMonth, exportProblem, MONEY_STATE_LABEL, monthLabel, monthRange, shiftMonth } from '../model';
import { time, vnd } from '../../../shared/lib/format';
import { ErrorMessage, Notice, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';
import { Pager } from '../../../shared/ui/Pager';

/**
 * On the screen the report is read one month at a time (the month picker and the two arrows). To take it away, "Xuất báo cáo" makes a spreadsheet file for any period from day to day, up to a year.
 */
export function SalesReportPage() {
  const [month, setMonth] = useState(() => currentMonth());
  const [page, setPage] = useState(0);
  const { from, to } = monthRange(month);
  const q = useQuery(salesReportQuery(from, to, page));
  const r = q.data;
  const t = r?.totals;
  const pages = r ? Math.max(1, Math.ceil(r.total_rows / REPORT_PAGE)) : 1;
  return <>
    <SellerHeader crumb="Báo cáo bán hàng" title="Doanh thu & số dư" lead="Chỉ tính đơn đã thanh toán và chưa hủy. Đơn chưa trả tiền hoặc đã hủy không phải doanh thu." actions={<Link to="seller/funds" className="nx-btn-secondary h-10">Số dư & rút tiền</Link>} />
    <form className="flex flex-wrap items-end gap-3 mb-4" onSubmit={(e) => e.preventDefault()} aria-label="Chọn tháng báo cáo">
      <button type="button" className="nx-btn-secondary h-11" onClick={() => { setMonth(shiftMonth(month, -1)); setPage(0); }}><Icon name="chevron_left" className="text-[18px]" />Tháng trước</button>
      <label className="nx-label">Tháng<input type="month" className="nx-input h-11" value={month} max={shiftMonth(currentMonth(), 12)} onChange={(e) => { if (/^\d{4}-\d{2}$/.test(e.target.value)) { setMonth(e.target.value); setPage(0); } }} /></label>
      <button type="button" className="nx-btn-secondary h-11" onClick={() => { setMonth(shiftMonth(month, 1)); setPage(0); }}>Tháng sau<Icon name="chevron_right" className="text-[18px]" /></button>
      {month !== currentMonth() && <button type="button" className="nx-btn-ghost h-11" onClick={() => { setMonth(currentMonth()); setPage(0); }}>Về tháng này</button>}
    </form>
    <ExportPanel key={month} month={month} />
    <QueryState pending={q.isPending} error={q.error}>{r && t && <div className="flex flex-col gap-6">
      <p className="font-body-sm text-body-sm text-on-surface-variant" data-testid="report-period">{monthLabel(month)}: từ {r.from.split('-').reverse().join('/')} đến {r.to.split('-').reverse().join('/')} (giờ Việt Nam, tính theo ngày thanh toán)</p>
      <section className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3" aria-label="Tổng kỳ" data-testid="report-totals">
        {([['Đơn', String(t.orders)], ['Sản phẩm bán', String(t.items_sold)], ['Tiền hàng', vnd(t.gross)], ['Phí sàn', vnd(t.fees)], ['Hỗ trợ vận chuyển', vnd(t.shipping_subsidy ?? '0')], ['Hoàn tiền', vnd(t.refunds)], ['Thực nhận', vnd(t.net)]] as const).map(([k, v]) => <div key={k} className="rounded-xl bg-surface-container-low p-4"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant">{k}</p><p className="font-headline-sm text-headline-sm tabular-nums">{v}</p></div>)}
      </section>
      <BalancesGrid funds={r.balances} />
      {r.rows.length === 0 ? <p className="rounded-xl bg-surface-container-low p-6 font-body-md text-body-md text-on-surface-variant">Không có đơn nào trong {monthLabel(month).toLowerCase()}.</p>
        : <div className="overflow-x-auto rounded-xl bg-surface-container-low p-4"><table className="nx-table w-full min-w-[910px]" data-testid="report-rows"><thead><tr><th>Đơn</th><th>Thanh toán</th><th>Sản phẩm</th><th className="text-right">Tiền hàng</th><th className="text-right">Phí sàn</th><th className="text-right">Hỗ trợ vận chuyển</th><th className="text-right">Hoàn</th><th className="text-right">Thực nhận</th><th>Trạng thái tiền</th></tr></thead>
          <tbody>{r.rows.map((x) => <tr key={x.order_id}><td><Link to={'seller/orders/' + x.order_id} className="text-primary hover:underline">#{x.order_number}</Link></td><td className="whitespace-nowrap">{time(x.paid_at)}</td>
            <td>{x.items.map((i) => <div key={i.product_id}>{i.title} × {i.quantity}</div>)}</td><td className="text-right tabular-nums">{vnd(x.gross)}</td><td className="text-right tabular-nums">{vnd(x.fee)}</td><td className="text-right tabular-nums">{vnd(x.shipping_subsidy ?? '0')}</td><td className="text-right tabular-nums">{vnd(x.refund)}</td><td className="text-right tabular-nums font-semibold">{vnd(x.net)}</td><td>{MONEY_STATE_LABEL[x.money_state]}</td></tr>)}</tbody></table></div>}
      <div className="flex flex-wrap items-center justify-between gap-2"><Pager page={page} total={pages} onPage={setPage} /><span className="font-label-sm text-label-sm text-outline">Trang {page + 1} / {pages} • {r.total_rows} đơn</span></div>
    </div>}</QueryState>
  </>;
}

/** The file for a period: two days and one button. It starts as the month on the screen (a new month starts it afresh: the panel is keyed by it) and can be any period of up to a year. */
function ExportPanel({ month }: { month: string }) {
  const range = monthRange(month);
  const [from, setFrom] = useState(range.from);
  const [to, setTo] = useState(range.to);
  const [state, setState] = useState<{ busy: boolean; done: string | null; error: Error | null }>({ busy: false, done: null, error: null });
  const problem = exportProblem(from, to);
  return <section className="rounded-xl bg-surface-container-low p-4 mb-4 flex flex-wrap items-end gap-3" aria-label="Xuất báo cáo" data-testid="report-export">
    <div className="basis-full"><h2 className="font-label-lg text-label-lg flex items-center gap-2"><Icon name="download" className="text-[18px] text-primary" />Xuất báo cáo</h2>
      <p className="font-body-sm text-body-sm text-on-surface-variant">Tải về tệp CSV (mở được bằng Excel) cho một khoảng ngày bất kỳ, tối đa một năm. Cùng số liệu với bảng bên dưới.</p></div>
    <label className="nx-label">Từ ngày<input type="date" className="nx-input h-11" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} aria-invalid={!!problem} /></label>
    <label className="nx-label">Đến ngày<input type="date" className="nx-input h-11" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} aria-invalid={!!problem} /></label>
    <button type="button" className="nx-btn h-11" disabled={!!problem || state.busy}
      onClick={() => { setState({ busy: true, done: null, error: null }); downloadSalesReport(from, to).then((name) => setState({ busy: false, done: name, error: null }), (error: Error) => setState({ busy: false, done: null, error })); }}>
      <Icon name="download" className="text-[18px]" />{state.busy ? 'Đang tạo tệp…' : 'Tải báo cáo (CSV)'}</button>
    {problem && <p className="basis-full font-body-sm text-body-sm text-error" role="alert">{problem}</p>}
    <ErrorMessage error={state.error} />
    {state.done && <div className="basis-full"><Notice tone="ok">Đã tải {state.done}.</Notice></div>}
  </section>;
}
