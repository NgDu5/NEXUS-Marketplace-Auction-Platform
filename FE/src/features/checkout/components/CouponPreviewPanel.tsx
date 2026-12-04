import { useQuery } from '@tanstack/react-query';
import { previewCoupon } from '../api';
import { vnd } from '../../../shared/lib/format';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';

/**
 * What the maker sees beside the form: the line a buyer will read, what the coupon does to carts of four sizes, who pays and the most it can cost. It is asked of the server (the checkout's own arithmetic)
 * whenever the form is valid, and nothing is saved.
 */
export function CouponPreviewPanel({ body, shop, limit }: { body: Record<string, unknown> | null; shop: boolean; limit: string | null }) {
  const q = useQuery({ queryKey: ['coupon-preview', shop, body], queryFn: () => previewCoupon(shop, body!), enabled: !!body, retry: false, staleTime: 60_000 });
  const p = q.data;
  return <aside className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-3 h-fit" aria-label="Xem trước" data-testid="coupon-preview">
    <h2 className="font-headline-sm text-headline-sm">Xem trước</h2>
    {!body && <p className="font-body-sm text-body-sm text-on-surface-variant">Điền đủ và đúng các ô để xem người mua sẽ đọc gì và mã tốn bao nhiêu{limit ? ` (mã của cửa hàng giảm tối đa ${limit} mỗi đơn)` : ''}.</p>}
    {body && q.isPending && <p className="font-body-sm text-body-sm text-on-surface-variant" role="status">Đang tính…</p>}
    <ErrorMessage error={q.error} />
    {p && <>
      <div><p className="font-label-sm text-label-sm text-outline uppercase">Người mua đọc</p><p className="font-body-md text-body-md" data-testid="preview-text">{p.public_text}</p></div>
      <div><p className="font-label-sm text-label-sm text-outline uppercase mb-1">Với giỏ hàng</p>
        <table className="nx-table w-full text-[13px]"><thead><tr><th>Tiền hàng</th><th className="text-right">Giảm</th><th className="text-right">Người mua trả</th></tr></thead>
          <tbody>{p.samples.map((s) => <tr key={s.cart} data-applies={s.applies}><td className="tabular-nums">{vnd(s.cart)}</td><td className="text-right tabular-nums">{s.applies ? vnd(s.discount) : 'Chưa đủ điều kiện'}</td><td className="text-right tabular-nums">{vnd(s.buyer_pays)}</td></tr>)}</tbody></table></div>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-1 font-body-sm text-body-sm">
        <dt className="text-outline">Ai chịu chi phí</dt><dd data-testid="preview-payer">{p.payer}</dd>
        <dt className="text-outline">Tối đa một lần dùng</dt><dd className="tabular-nums">{p.max_per_use ? vnd(p.max_per_use) : 'Không có trần'}</dd>
        <dt className="text-outline">Tối đa cả mã</dt><dd className="tabular-nums" data-testid="preview-total">{p.max_total_cost ? vnd(p.max_total_cost) : 'Không có trần'}</dd>
      </dl>
      {p.warnings.map((w) => <Notice key={w} tone="warn">{w}</Notice>)}
    </>}
  </aside>;
}
