import { useQuery } from '@tanstack/react-query';
import { useRoute } from '../../../shared/lib/router';
import { holdsQuery, movementsQuery } from '../api';
import { HoldsTable } from '../components/HoldsTable';
import { LedgerLog } from '../components/LedgerLog';
import { LedgerSummary } from '../components/LedgerSummary';
import { ProductPicker } from '../components/ProductPicker';
import { useStock } from '../hooks/useStock';
import { ledgerBalance, liveHolds } from '../model';
import { QueryState } from '../../../shared/ui/Feedback';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

export function LedgerPage() {
  const { query } = useRoute();
  const { stock, images } = useStock();
  const list = stock.data ?? [];
  const id = query.get('product') ?? list[0]?.id ?? '';
  const p = list.find((x) => x.id === id);
  const movements = useQuery(movementsQuery(id, 15000));
  const holds = useQuery(holdsQuery(id, { refetchInterval: 15000 }));
  const ms = movements.data ?? [];
  const { sumHand, sumRes, balanced } = ledgerBalance(ms, p);
  const live = liveHolds(holds.data ?? []);
  return <>
    <SellerHeader crumb="Sổ cái & giữ chỗ" title="Sổ cái tồn kho & cơ chế giữ chỗ" />
    <QueryState pending={stock.isPending} error={stock.error} empty={!list.length} emptyText="Chưa có sản phẩm.">{p && <>
      <div className="mb-6 max-w-xl"><ProductPicker list={list} value={id} base="seller/inventory/ledger" /></div>
      <LedgerSummary live={live} p={p} sumHand={sumHand} sumRes={sumRes} balanced={balanced} />
      <HoldsTable id={id} p={p} image={images[id]} holds={holds.data ?? []} pending={holds.isPending} error={holds.error} />
      <LedgerLog movements={ms} pending={movements.isPending} error={movements.error} />
    </>}</QueryState>
  </>;
}
