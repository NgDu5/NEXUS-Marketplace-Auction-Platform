import type { AuctionCandidate } from '../types';
import { isCandidateEligible, orderCandidates, type EditorProduct } from '../hooks/useAuctionEditor';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';
import { vnd } from '../../../shared/lib/format';

export function EditorProductSection({ id, candidates, productId, setProductId, product, pending, error }: {
  id: string | undefined; candidates: readonly AuctionCandidate[]; productId: string; setProductId: (id: string) => void; product: EditorProduct | undefined; pending: boolean; error: Error | null;
}) {
  const ordered = orderCandidates(candidates);
  const eligible = ordered.filter(isCandidateEligible);
  const blocked = ordered.filter((c) => !isCandidateEligible(c)).map((c) => {
    if (c.sale_type === 'DIRECT_SALE' && !c.reasons.some((r) => r.code === 'AUCTION_NOT_ENABLED')) {
      return {
        ...c,
        reasons: [
          ...c.reasons,
          {
            code: 'AUCTION_NOT_ENABLED',
            message: 'Sản phẩm chưa bật hình thức đấu giá (DIRECT_SALE).',
            next_step: 'Đổi hình thức bán sang Chỉ đấu giá trong trang sửa sản phẩm.',
          },
        ],
      };
    }
    return c;
  });
  return (
    <section className="rounded-xl bg-surface-container-low p-6"><div className="flex items-center justify-between gap-3 mb-4"><h2 className="font-headline-sm text-headline-sm">Sản phẩm đấu giá</h2><span className="nx-chip bg-tertiary/10 text-tertiary">Khả dụng: {product ? product.available_quantity : '—'}</span></div>
      {id ? null : <QueryState pending={pending} error={error} empty={!candidates.length} emptyText={<span>Bạn chưa có sản phẩm nào. <Link to="seller/products/new" className="text-primary">Tạo sản phẩm</Link> rồi nhập tồn.</span>}>
        {eligible.length > 0 ? <label className="nx-label mb-4">Sản phẩm đủ điều kiện<select value={productId} onChange={(e) => setProductId(e.target.value)} className="nx-input h-11" data-testid="auction-picker">{eligible.map((p) => <option key={p.product_id} value={p.product_id}>{p.sku_code} — {p.title} (còn {p.available_quantity})</option>)}</select></label>
          : <p className="font-body-md text-body-md text-on-surface-variant mb-4" data-testid="auction-none">Hiện chưa có sản phẩm nào đủ điều kiện đấu giá. Xem lý do và việc cần làm bên dưới.</p>}
        {blocked.length > 0 && <details className="rounded-lg bg-surface-container p-3 mb-2" open={eligible.length === 0}><summary className="cursor-pointer font-label-md text-label-md text-on-surface">Chưa đủ điều kiện ({blocked.length})</summary>
          <ul className="mt-3 flex flex-col gap-3" data-testid="auction-blocked">{blocked.map((c) => <li key={c.product_id} className="flex gap-3"><ProductImage src={c.main_image_ref} alt="" className="w-12 h-12 rounded object-cover shrink-0" />
            <div className="min-w-0"><p className="font-label-md text-label-md text-on-surface">{c.title} <span className="font-mono text-[11px] text-outline">{c.sku_code}</span></p>
              <ul className="mt-1 flex flex-col gap-1">{c.reasons.map((r) => <li key={r.code} className="font-body-sm text-body-sm text-on-surface-variant" data-reason={r.code}><span className="text-error">{r.message}</span> {r.next_step}</li>)}</ul></div></li>)}</ul></details>}
      </QueryState>}
      {product && <div className="rounded-lg bg-surface-container p-4 flex flex-col sm:flex-row gap-4"><ProductImage src={product.main_image_ref} alt="" className="w-full sm:w-40 aspect-[4/3] rounded-lg object-cover" /><div><p className="font-label-sm text-label-sm text-primary">{product.sku_code}</p><h3 className="font-headline-md text-headline-md">{product.title}</h3>{product.description && <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">{product.description}</p>}<p className="mt-1.5 font-body-sm text-body-sm text-on-surface-variant" data-testid="selected-product-estimate">Giá trị ước tính: <strong className="text-primary tabular-nums">{product.estimated_value ? vnd(product.estimated_value) : 'Chưa khai báo'}</strong></p><p className="font-body-sm text-body-sm text-tertiary mt-2 flex items-center gap-1"><Icon name="event_available" className="text-[16px]" />Lên lịch sẽ giữ 1 sản phẩm khả dụng; mỗi sản phẩm chỉ có 1 phiên mở tại một thời điểm.</p></div></div>}
    </section>
  );
}
