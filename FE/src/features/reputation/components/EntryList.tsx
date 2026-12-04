import type { Reputation, ReputationEntry } from '../types';
import { isReversed } from '../model';
import { time } from '../../../shared/lib/format';
import { Link } from '../../../shared/ui/Link';

const sign = (n: number) => (n > 0 ? `+${n}` : String(n));

function Line({ e, all }: { e: ReputationEntry; all: readonly ReputationEntry[] }) {
  const reversed = isReversed(e, all);
  return <li className="rounded-lg bg-surface-container p-4 flex flex-wrap items-start justify-between gap-3" data-entry-type={e.entry_type}>
    <div className="flex flex-col gap-1">
      <p className="font-label-md text-label-md">{e.entry_type === 'NO_PAYMENT_PENALTY' ? 'Quá hạn thanh toán phiên thắng' : 'Đảo phạt'}{reversed && <span className="nx-chip ml-2 bg-surface-container-high text-on-surface-variant">Đã được đảo</span>}</p>
      <p className="font-body-sm text-body-sm text-on-surface-variant">{time(e.created_at)}{e.reason ? ' · ' + e.reason : ''}</p>
      {e.order_id && <Link to={'orders/' + e.order_id} className="font-body-sm text-body-sm underline">Xem đơn liên quan</Link>}
    </div>
    <div className="text-right"><p className={`font-headline-sm text-headline-sm tabular-nums ${e.points < 0 ? 'text-error' : 'text-tertiary'}`}>{sign(e.points)} điểm</p><p className="font-label-sm text-label-sm text-outline tabular-nums">{e.score_before} → {e.score_after}</p></div>
  </li>;
}

export function EntryList({ r }: { r: Reputation }) {
  return <section className="flex flex-col gap-3" aria-label="Lịch sử điểm">
    <h2 className="font-headline-md text-headline-md">Lịch sử điểm uy tín</h2>
    {r.entries.length === 0 ? <p className="font-body-md text-body-md text-on-surface-variant">Chưa có vi phạm nào. Giữ nguyên {r.max_score} điểm bằng cách thanh toán đúng hạn.</p>
      : <ul className="flex flex-col gap-3">{r.entries.map((e) => <Line key={e.id} e={e} all={r.entries} />)}</ul>}
  </section>;
}

export function SuspensionHistory({ r }: { r: Reputation }) {
  const past = r.suspensions.filter((s) => !s.active);
  if (!past.length) return null;
  return <section className="flex flex-col gap-3" aria-label="Lịch sử khóa đặt giá">
    <h2 className="font-headline-md text-headline-md">Lịch sử khóa đặt giá</h2>
    <ul className="flex flex-col gap-2">{past.map((s) => <li key={s.id} className="rounded-lg bg-surface-container p-4 font-body-sm text-body-sm"><p>{time(s.starts_at)} → {time(s.blocked_until)}</p>{s.lifted_at && <p className="text-on-surface-variant">Được gỡ lúc {time(s.lifted_at)}{s.lift_reason ? ': ' + s.lift_reason : ''}</p>}</li>)}</ul>
  </section>;
}
