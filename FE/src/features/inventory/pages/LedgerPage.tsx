import { useQuery } from '@tanstack/react-query';
import { useRoute } from '../../../shared/lib/router';
import { holdsQuery, movementsQuery } from '../api';
import { HoldsTable } from '../components/HoldsTable';
import { LedgerLog } from '../components/LedgerLog';
import { LedgerSummary } from '../components/LedgerSummary';
import { ProductPicker } from '../components/ProductPicker';
import { useStock } from '../hooks/useStock';
import { ledgerBalance, liveHolds } from '../model';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

export function LedgerPage() {
  const { query } = useRoute();
  const { stock, images } = useStock();
  const list = stock.data ?? [];
  const id = query.get('product') ?? list[0]?.id ?? '';
  const p = list.find((x) => x.id === id);
  const movements = useQuery(movementsQuery(p?.id ?? '', 15000));
  const holds = useQuery(holdsQuery(p?.id ?? '', { refetchInterval: 15000 }));
  const ms = movements.data ?? [];
  const { sumHand, sumRes, balanced } = ledgerBalance(ms, p);
  const live = liveHolds(holds.data ?? []);
  return <>
    <SellerHeader crumb="Lịch sử tồn kho" title="Lịch sử tồn kho & hàng đang giữ" />
    <QueryState pending={stock.isPending} error={stock.error} onRetry={() => void stock.refetch()} empty={!list.length}
      emptyText={<><p>Chưa có sản phẩm để xem lịch sử tồn kho.</p><Link to="seller/products/new?mode=sale" className="nx-btn-secondary mt-3">Đăng sản phẩm</Link></>}>
      <div className="mb-6 max-w-xl space-y-4">
        {!p && <Notice tone="warn">Sản phẩm trong liên kết không có trong kho của bạn. Hãy chọn sản phẩm khác.</Notice>}
        <ProductPicker list={list} value={p?.id ?? ''} base="seller/inventory/ledger" />
      </div>
      {p && <>
      {movements.isSuccess && holds.isSuccess && <LedgerSummary live={live} p={p} sumHand={sumHand} sumRes={sumRes} balanced={balanced} />}
      <HoldsTable id={id} p={p} image={images[id]} holds={holds.data ?? []} pending={holds.isPending} error={holds.error} />
      <LedgerLog movements={ms} pending={movements.isPending} error={movements.error} />
    </>}</QueryState>
  </>;
}
