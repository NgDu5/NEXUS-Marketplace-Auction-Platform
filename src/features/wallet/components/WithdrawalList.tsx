import { useEffect, useMemo, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { walletKeys, withdrawalsQuery, type Withdrawal } from '../api';
import { WITHDRAWAL_LABEL, withdrawalHelp } from '../model';
import { time, vnd } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { QueryState } from '../../../shared/ui/Feedback';

/** Recent withdrawals. While one is with the bank the list is asked again every two seconds, and when one finishes the balance and the ledger are refreshed too. */
export function WithdrawalList() {
  const client = useQueryClient();
  const q = useQuery(withdrawalsQuery());
  const list = useMemo(() => q.data ?? [], [q.data]);
  const open = list.filter((w) => w.status === 'PROCESSING' || w.status === 'UNKNOWN').length;
  const before = useRef(open);
  useEffect(() => {
    if (open < before.current) void client.invalidateQueries({ queryKey: walletKeys.wallet });
    before.current = open;
  }, [open, client]);
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-3" aria-labelledby="withdrawals-h">
    <h2 id="withdrawals-h" className="font-headline-sm text-headline-sm">Lệnh rút gần đây</h2>
    <QueryState pending={q.isPending} error={q.error} empty={!list.length} emptyText="Chưa có lệnh rút nào.">
      <ul className="flex flex-col gap-3" data-testid="withdrawal-list">{list.slice(0, 8).map((w) => <WithdrawalItem key={w.id} w={w} />)}</ul>
    </QueryState>
  </section>;
}

function WithdrawalItem({ w }: { w: Withdrawal }) {
  return <li className="rounded-lg bg-surface-container p-3 flex flex-col gap-1.5" data-withdrawal-status={w.status}>
    <div className="flex flex-wrap items-center justify-between gap-2"><strong className="tabular-nums">{vnd(w.amount)}</strong><Badge value={w.status} label={WITHDRAWAL_LABEL[w.status]} /></div>
    <p className="font-body-sm text-body-sm text-on-surface-variant">{withdrawalHelp(w)}</p>
    <p className="font-label-sm text-label-sm text-outline">Tới {w.bank_name} {w.account_number} • mã lệnh <span className="font-mono [overflow-wrap:anywhere]">{w.reference}</span> • {time(w.requested_at)}{w.finished_at ? ' • xong ' + time(w.finished_at) : ''}{w.bank_transaction_id ? ' • giao dịch ' + w.bank_transaction_id : ''}</p>
  </li>;
}
