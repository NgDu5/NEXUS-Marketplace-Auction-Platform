import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { walletQuery } from '../api';
import { BalanceToggle, MaskedMoney } from '../../../shared/ui/MaskedMoney';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

/** The buyer's wallet balance at the top of every page (hidden by default; the eye shows it). */
export function WalletChip() {
  const { can } = useSession();
  const allowed = can('WALLET.VIEW');
  const q = useQuery(walletQuery(allowed));
  if (!allowed || !q.data) return null;
  return <span className="hidden sm:flex items-center gap-1 rounded-full bg-surface-container px-3 py-1" data-testid="wallet-chip">
    <Link to="wallet" className="flex items-center gap-2 text-on-surface hover:text-primary" ariaLabel="Mở ví của tôi"><Icon name="account_balance_wallet" className="text-[20px] text-primary" /><span className="font-label-md text-label-md tabular-nums"><MaskedMoney value={q.data.balance} /></span></Link>
    <BalanceToggle className="!p-1" />
  </span>;
}
