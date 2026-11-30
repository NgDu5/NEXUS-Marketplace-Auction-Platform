import { useQuery } from '@tanstack/react-query';
import { useRoute } from '../../../shared/lib/router';
import { holdsQuery, movementsQuery } from '../api';
import { AdjustmentAside } from '../components/AdjustmentAside';
import { AdjustmentForm } from '../components/AdjustmentForm';
import { LedgerInvariant } from '../components/LedgerInvariant';
import { ProductPicker } from '../components/ProductPicker';
import { useAdjustment } from '../hooks/useAdjustment';
import { useStock } from '../hooks/useStock';
import { liveHolds } from '../model';
import type { Stock } from '../types';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

export function AdjustmentPage() {
  const { query } = useRoute();
  const { stock, images } = useStock();
  const list = stock.data ?? [];
  const id = query.get('product') ?? list[0]?.id ?? '';
  const p = list.find((x) => x.id === id);
  return <>
    <SellerHeader crumb="Điều chỉnh tồn" title="Điều chỉnh tồn & nhập kho" />
    <QueryState pending={stock.isPending} error={stock.error} onRetry={() => void stock.refetch()} empty={!list.length}
      emptyText={<><p>Chưa có sản phẩm để điều chỉnh.</p><Link to="seller/products/new?mode=sale" className="nx-btn-secondary mt-3">Đăng sản phẩm</Link></>}>
      {p ? <AdjustProduct key={p.id} product={p} list={list} images={images} /> : <div className="max-w-xl space-y-4">
        <Notice tone="warn">Sản phẩm trong liên kết không có trong kho của bạn. Hãy chọn sản phẩm khác.</Notice>
        <ProductPicker list={list} value="" base="seller/inventory/adjust" />
      </div>}
    </QueryState>
  </>;
}

function AdjustProduct({ product: p, list, images }: { product: Stock; list: readonly Stock[]; images: Record<string, string | undefined> }) {
  const id = p.id;
  const adjustment = useAdjustment(id, p);
  const movements = useQuery(movementsQuery(id));
  const holds = useQuery(holdsQuery(id, { refetchInterval: 15000 }));
  const live = liveHolds(holds.data ?? []);
  const { R, O2, blocked } = adjustment.preview;
  return <>
      {blocked && <section className="rounded-xl bg-error-container/60 border border-error/50 p-5 mb-6 flex gap-4" role="alert"><span className="w-12 h-12 shrink-0 rounded-lg bg-error-container flex items-center justify-center text-on-error-container"><Icon name="lock" /></span><div><p className="font-label-lg text-label-lg text-on-error-container">Chưa thể giảm xuống mức này</p><p className="font-body-md text-body-md text-on-error-container mt-1">Sản phẩm {p.sku_code} đang được giữ {R} món cho đơn hoặc phiên đấu giá, nên tồn thực tế không được thấp hơn {R} (bạn đang nhập giảm còn {O2}). Hãy giảm ít hơn hoặc chờ các đơn xử lý xong.</p></div></section>}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <AdjustmentForm list={list} id={id} p={p} images={images} adjustment={adjustment} />
        <LedgerInvariant preview={adjustment.preview} />
        <AdjustmentAside id={id} movements={movements} holds={holds} live={live} />
      </div>
  </>;
}
