import type { Movement } from '../types';
import { time } from '../../../shared/lib/format';
import { labels } from '../../../shared/lib/labels';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

const signed = (n: number) => (n > 0 ? '+' : '') + n;

/** What a stock entry did, in words: "Tồn thực tế +5", "Đang giữ −1". */
function change(m: Movement) {
  const parts: React.ReactNode[] = [];
  if (m.delta_on_hand) parts.push(<span key="h" className={m.delta_on_hand < 0 ? 'text-error' : 'text-tertiary'}>Tồn thực tế {signed(m.delta_on_hand)}</span>);
  if (m.delta_reserved) parts.push(<span key="r" className="text-secondary">Đang giữ {signed(m.delta_reserved)}</span>);
  return parts.length ? parts.flatMap((x, i) => (i ? [' · ', x] : [x])) : 'Không đổi số lượng';
}

export function LedgerLog({ movements, pending, error }: { movements: readonly Movement[]; pending: boolean; error: Error | null }) {
  return (
    <section className="rounded-xl bg-surface-container-low p-6"><h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md flex items-center gap-2 mb-2"><Icon name="history" className="text-primary" />Lịch sử nhập, bán và giữ hàng</h2>
      <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">Mỗi dòng là một lần thay đổi số lượng. Dòng đã ghi không sửa hay xóa được; sai sót được sửa bằng một lần điều chỉnh mới.</p>
      <QueryState pending={pending} error={error} empty={!movements.length}><ul className="divide-y divide-outline-variant/20">{movements.map((m) => <li key={m.id} className="py-3 grid grid-cols-1 md:grid-cols-12 gap-x-4 gap-y-1 items-baseline" data-kind={m.kind}>
        <span className="md:col-span-3 font-label-lg text-label-lg">{labels[m.kind] ?? m.kind}</span>
        <p className="md:col-span-6 font-body-sm text-body-sm text-on-surface-variant"><span className="tabular-nums">{change(m)}</span>{m.reason ? ' — ' + m.reason : ''}</p>
        <p className="md:col-span-3 md:text-right font-body-sm text-body-sm text-outline">{time(m.occurred_at)} · {m.by_user ? 'Người bán' : 'Hệ thống'}</p>
      </li>)}</ul></QueryState></section>
  );
}
