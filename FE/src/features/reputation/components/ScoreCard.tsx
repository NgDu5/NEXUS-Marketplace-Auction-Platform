import type { Reputation } from '../types';
import { pointsBelowMax, scoreTone, THRESHOLD, violationsInWindow } from '../model';

const BAR = { ok: 'bg-tertiary', warn: 'bg-primary', error: 'bg-error' } as const;

export function ScoreCard({ r }: { r: Reputation }) {
  const tone = scoreTone(r.score);
  const n = violationsInWindow(r.entries, r.server_time);
  const lost = pointsBelowMax(r);
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" aria-label="Điểm uy tín">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Điểm uy tín</p><p className="font-headline-xl text-headline-xl tabular-nums" data-testid="reputation-score">{r.score}<span className="text-on-surface-variant text-headline-md"> / {r.max_score}</span></p></div>
      <div className="text-right"><p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Vi phạm hợp lệ trong 30 ngày</p><p className="font-headline-md text-headline-md tabular-nums" data-testid="reputation-violations">{n} / {THRESHOLD}</p></div>
    </div>
    <div className="h-2 rounded-full bg-surface-container overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={r.max_score} aria-valuenow={r.score} aria-label="Điểm uy tín"><div className={`h-full ${BAR[tone]}`} style={{ width: `${Math.max(0, Math.min(100, (r.score / r.max_score) * 100))}%` }} /></div>
    {lost > 0 && <p className="font-body-sm text-body-sm text-on-surface-variant" data-testid="reputation-lost">Hiện thấp hơn mức tối đa {lost} điểm (đã tính các lần đảo phạt). Mỗi đơn quá hạn bị trừ {r.penalty_points} điểm.</p>}
  </section>;
}
