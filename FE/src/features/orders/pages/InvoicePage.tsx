import { useQuery } from '@tanstack/react-query';
import { ApiError } from '../../../shared/api/client';
import { invoiceQuery } from '../api';
import { OrderDiscountLines } from '../components/SettlementPanel';
import { big, time, vnd } from '../../../shared/lib/format';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function InvoicePage({ id }: { id: string }) {
  const invoice = useQuery(invoiceQuery(id));
  const i = invoice.data;
  const o = i?.order;
  const download = () => { if (!i) return; const blob = new Blob([JSON.stringify(i, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = i.invoice_number + '.json'; a.click(); URL.revokeObjectURL(url); };
  if (invoice.error instanceof ApiError && invoice.error.status === 404) return <div className="max-w-2xl mx-auto flex flex-col gap-4"><h1 className="font-headline-md text-headline-md">Chứng từ giao dịch</h1><Notice tone="info" title="Chưa có chứng từ cho đơn này">Chứng từ giao dịch chỉ phát hành một lần khi đơn hoàn tất (đã giao thành công). Đơn đang xử lý hoặc đã hủy không có chứng từ.</Notice><Link to={'orders/' + id} className="nx-btn-secondary h-10 w-fit"><Icon name="arrow_back" className="text-[18px]" />Về đơn hàng</Link></div>;
  return <QueryState pending={invoice.isPending} error={invoice.error}>{i && <div className="max-w-4xl mx-auto print-surface">
    <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6"><Link to={'orders/' + id} className="nx-btn-ghost"><Icon name="arrow_back" className="text-[18px]" />Về đơn hàng</Link><div className="flex gap-2"><button type="button" className="nx-btn h-10" onClick={() => window.print()}><Icon name="print" className="text-[18px]" />In / lưu PDF</button><button type="button" className="nx-btn-secondary h-10" onClick={download}><Icon name="download" className="text-[18px]" />Tải chứng từ JSON</button></div></div>
    <article className="rounded-xl bg-surface-container-low p-6 md:p-10 border border-outline-variant/40">
      <header className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-outline-variant/40"><div className="flex items-center gap-3"><img src="/assets/stitch/nexus-mark.png" alt="" className="w-12 h-12 object-contain" /><div><h1 className="sr-only">Chứng từ giao dịch</h1><p className="font-headline-sm text-headline-sm text-primary tracking-wider">NEXUS</p><p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">Chứng từ giao dịch</p></div></div>
        <div className="md:text-right"><p className="font-mono text-primary">{i.invoice_number}</p><p className="font-body-sm text-body-sm text-on-surface-variant">Phát hành {time(i.issued_at)}</p></div></header>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6"><div><p className="font-label-sm text-label-sm uppercase text-outline">Người bán</p><p className="font-label-lg text-label-lg mt-1">{i.seller_name_snapshot}</p><p className="font-body-sm text-body-sm text-on-surface-variant">{i.seller_address_snapshot}</p></div><div><p className="font-label-sm text-label-sm uppercase text-outline">Người mua</p><p className="font-label-lg text-label-lg mt-1">{i.buyer_name_snapshot}</p><p className="font-body-sm text-body-sm text-on-surface-variant">{i.buyer_address_snapshot}</p></div></div>
      <div className="overflow-x-auto"><table className="nx-table w-full min-w-[520px]"><thead><tr><th>SKU / sản phẩm</th><th className="text-right">Số lượng</th><th className="text-right">Đơn giá</th><th className="text-right">Thành tiền</th></tr></thead><tbody>{i.items.map((r, n) => <tr key={n}><td><span className="font-mono text-[12px] text-outline">{r.sku_snapshot}</span><br />{r.product_title_snapshot}</td><td className="text-right tabular-nums">{r.quantity}</td><td className="text-right tabular-nums">{vnd(r.unit_price_snapshot)}</td><td className="text-right tabular-nums">{vnd(big(r.unit_price_snapshot) * big(r.quantity))}</td></tr>)}</tbody></table></div>
      <dl className="mt-6 ml-auto max-w-sm flex flex-col gap-2 font-body-md text-body-md">
        <div className="flex justify-between gap-2"><dt className="text-on-surface-variant">Phí vận chuyển</dt><dd className="tabular-nums">{vnd(o?.shipping_fee)}</dd></div>
        {o && <OrderDiscountLines order={o} />}
        <div className="flex justify-between gap-2"><dt className="text-on-surface-variant">Thuế</dt><dd className="text-outline">Chưa tính thuế</dd></div>
        <div className="flex justify-between items-baseline gap-2 border-t border-outline-variant/40 pt-3"><dt className="font-label-lg text-label-lg">Tổng đã thanh toán</dt><dd className="font-headline-md text-headline-md text-primary tabular-nums">{vnd(o?.total_amount)}</dd></div>
      </dl>
      <footer className="mt-8 pt-4 border-t border-outline-variant/40 font-label-sm text-label-sm text-outline">Đơn {o?.order_number} · Chứng từ bất biến, phát hành một lần khi đơn hoàn tất</footer>
    </article>
  </div>}</QueryState>;
}
