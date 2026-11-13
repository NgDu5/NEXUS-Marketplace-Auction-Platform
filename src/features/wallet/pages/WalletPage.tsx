import { BalanceToggle, MaskedMoney } from '../../../shared/ui/MaskedMoney';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { walletQuery } from '../api';
import { LedgerTable } from '../components/LedgerTable';
import { TopupList } from '../components/TopupList';
import { TopupPanel } from '../components/TopupPanel';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function WalletPage() {
  const { can } = useSession();
  const q = useQuery(walletQuery(can('WALLET.VIEW')));
  const w = q.data;
  return <div className="flex flex-col gap-6">
    <header className="flex flex-col gap-1"><h1 className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl text-on-surface">Ví của tôi</h1>
      <p className="font-body-md text-body-md text-on-surface-variant">Số dư ví dùng để thanh toán đơn hàng.</p></header>
    <QueryState pending={q.isPending} error={q.error}>{w && <>
      <section className="rounded-xl bg-surface-container-low p-6 flex flex-wrap items-center justify-between gap-4" aria-label="Số dư ví">
        <div className="flex items-center gap-4"><span className="w-12 h-12 rounded-full bg-primary/15 text-primary flex items-center justify-center"><Icon name="account_balance_wallet" className="text-[26px]" /></span>
          <div><p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider flex items-center gap-2">Số dư khả dụng <BalanceToggle /></p><p className="font-headline-xl text-headline-xl text-primary tabular-nums" data-testid="wallet-balance"><MaskedMoney value={w.balance} /></p></div></div>
      </section>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start"><TopupPanel wallet={w} /><TopupList /></div>
      <LedgerTable />
    </>}</QueryState>
  </div>;
}
