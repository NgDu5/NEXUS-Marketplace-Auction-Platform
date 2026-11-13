import { useQuery } from '@tanstack/react-query';
import { useRoute } from '../../../shared/lib/router';
import { holdsQuery, movementsQuery } from '../api';
import { AdjustmentAside } from '../components/AdjustmentAside';
import { AdjustmentForm } from '../components/AdjustmentForm';
import { LedgerInvariant } from '../components/LedgerInvariant';
import { useAdjustment } from '../hooks/useAdjustment';
import { useStock } from '../hooks/useStock';
import { liveHolds } from '../model';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

export function AdjustmentPage() {
  const { query } = useRoute();
  const { stock, images } = useStock();
  const list = stock.data ?? [];
  const id = query.get('product') ?? list[0]?.id ?? '';
  const p = list.find((x) => x.id === id);
  const adjustment = useAdjustment(id, p);
  const movements = useQuery(movementsQuery(id));
  const holds = useQuery(holdsQuery(id, { refetchInterval: 15000 }));
  const live = liveHolds(holds.data ?? []);
  const { R, O2, A2, blocked } = adjustment.preview;
  return <>
    <SellerHeader crumb="Phiếu điều chỉnh" title="Lập phiếu điều chỉnh & nhập kho sản phẩm" />
    <QueryState pending={stock.isPending} error={stock.error} empty={!list.length} emptyText="Chưa có sản phẩm để điều chỉnh.">{p && <>
      {blocked && <section className="rounded-xl bg-error-container/60 border border-error/50 p-5 mb-6 flex gap-4" role="alert"><span className="w-12 h-12 rounded-lg bg-error-container flex items-center justify-center text-on-error-container"><Icon name="lock" /></span><div><p className="font-label-sm text-label-sm uppercase text-on-error-container">Vi phạm ràng buộc giữ chỗ</p><p className="font-body-md text-body-md text-on-error-container mt-1">SKU {p.sku_code} đang giữ {R} món cho đơn/phiên. Giảm thực có về {O2} sẽ làm khả dụng âm ({O2} − {R} = {A2}). Máy chủ sẽ từ chối phiếu này.</p></div></section>}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <AdjustmentForm list={list} id={id} p={p} images={images} adjustment={adjustment} />
        <LedgerInvariant preview={adjustment.preview} />
        <AdjustmentAside id={id} movements={movements} holds={holds} live={live} />
      </div></>}</QueryState>
  </>;
}
