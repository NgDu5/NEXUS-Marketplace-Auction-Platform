import { useQuery } from '@tanstack/react-query';
import { withdrawalsQuery } from '../api';
import { WITHDRAWAL_HINT, WITHDRAWAL_LABEL } from '../model';
import type { WithdrawalStatus } from '../types';
import { time, vnd } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { QueryState } from '../../../shared/ui/Feedback';

const TONE: Record<WithdrawalStatus, string> = { PROCESSING: 'PENDING', UNKNOWN: 'UNKNOWN', SUCCEEDED: 'SUCCEEDED', FAILED: 'FAILED' };

export function WithdrawalList() {
  const q = useQuery(withdrawalsQuery());
  const rows = q.data ?? [];
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" aria-labelledby="withdrawals-h">
    <h2 id="withdrawals-h" className="font-headline-sm text-headline-sm">Lịch sử rút tiền</h2>
    <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText="Chưa có yêu cầu rút nào.">
      <ul className="flex flex-col gap-3" data-testid="withdrawal-list">{rows.map((w) => <li key={w.id} className="rounded-lg bg-surface-container p-4 flex flex-col gap-1" data-withdrawal-status={w.status}>
        <div className="flex flex-wrap items-center gap-2"><strong className="font-headline-sm text-headline-sm tabular-nums">{vnd(w.amount)}</strong><Badge value={TONE[w.status]} label={WITHDRAWAL_LABEL[w.status]} /><span className="nx-chip">Mô phỏng</span></div>
        {WITHDRAWAL_HINT[w.status] && <p className="font-body-sm text-body-sm text-on-surface-variant">{WITHDRAWAL_HINT[w.status]}</p>}
        <p className="font-label-sm text-label-sm text-outline">Tạo {time(w.created_at)}{w.completed_at ? ' • Hoàn tất ' + time(w.completed_at) : ''}{w.provider_reference ? ' • Mã ' + w.provider_reference : ''}</p>
      </li>)}</ul>
    </QueryState>
  </section>;
}
