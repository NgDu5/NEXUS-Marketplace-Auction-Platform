import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { resumeTopup, topupsQuery, walletKeys, type Topup } from '../api';
import { releaseTopupKey, topupHelp, topupLabel } from '../model';
import { time, vnd } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';

export function TopupList() {
  const q = useQuery(topupsQuery());
  const list = useMemo(() => q.data ?? [], [q.data]);
  useEffect(() => { releaseTopupKey(list.filter((t) => t.status === 'SUCCEEDED' || t.status === 'FAILED').map((t) => t.id)); }, [list]);
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-3" aria-labelledby="topups-h">
    <h2 id="topups-h" className="font-headline-sm text-headline-sm">Các lần nạp gần đây</h2>
    <QueryState pending={q.isPending} error={q.error} empty={!list.length} emptyText="Chưa có lần nạp nào.">
      <ul className="flex flex-col gap-3" data-testid="topup-list">{list.slice(0, 8).map((t) => <TopupItem key={t.id} t={t} />)}</ul>
    </QueryState>
  </section>;
}

function TopupItem({ t }: { t: Topup }) {
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const simulated = t.provider_mode === 'SIMULATED';
  const open = t.status === 'PENDING' || t.status === 'UNKNOWN';
  const resume = async () => {
    setBusy(true); setError(null);
    try { const r = await resumeTopup(t.id); if (r.payment_url) { window.location.assign(r.payment_url); return; } await client.invalidateQueries({ queryKey: walletKeys.topups }); }
    catch (e) { setError(e as Error); await client.invalidateQueries({ queryKey: walletKeys.topups }); } finally { setBusy(false); }
  };
  return <li className="rounded-lg bg-surface-container p-3 flex flex-col gap-1.5" data-topup-status={t.status} data-topup-mode={t.provider_mode}>
    <div className="flex flex-wrap items-center justify-between gap-2"><strong className="tabular-nums">{vnd(t.amount)}</strong><Badge value={t.status} label={topupLabel(t.status, t.provider_mode)} /></div>
    <p className="font-body-sm text-body-sm text-on-surface-variant">{topupHelp(t)}</p>
    <p className="font-label-sm text-label-sm text-outline">{simulated ? 'Mô phỏng' : 'VNPAY sandbox'} • tham chiếu <span className="font-mono">{t.merchant_reference}</span> • {time(t.initiated_at)}{t.expires_at && t.status === 'PENDING' ? ' • cổng mở đến ' + time(t.expires_at) : ''}</p>
    {t.status === 'PENDING' && t.resumable && <button type="button" className="nx-btn h-10 self-start" disabled={busy} onClick={() => void resume()}>{busy ? 'Đang mở cổng…' : 'Tiếp tục ở cổng VNPAY'}</button>}
    <ErrorMessage error={error} />
    {simulated && open && <details className="rounded-lg bg-surface-container-low p-3 font-body-sm text-body-sm text-on-surface-variant" data-testid="simulator-guide"><summary className="cursor-pointer font-label-md text-label-md text-on-surface">Hướng dẫn cho nhân viên Hỗ trợ (chế độ mô phỏng)</summary>
      <ol className="mt-2 list-decimal pl-5 flex flex-col gap-1">
        <li>Đăng nhập tài khoản Hỗ trợ (SUPPORT) ở một phiên khác và mở Swagger của máy chủ (<span className="font-mono">/swagger-ui.html</span>).</li>
        <li>Gọi <span className="font-mono">POST /api/v1/demo/wallet-topups/{'{id}'}/events</span> với <span className="font-mono">{'{"outcome":"SUCCEEDED"}'}</span> (hoặc <span className="font-mono">FAILED</span>).</li>
        <li>Mã lần nạp: <span className="font-mono break-all" data-testid="topup-id">{t.id}</span>. Đối chiếu số tiền {vnd(t.amount)} và tham chiếu ở trên trước khi xác nhận.</li>
      </ol></details>}
  </li>;
}
