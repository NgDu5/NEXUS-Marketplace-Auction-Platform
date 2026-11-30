import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { resumeTopup, topupsQuery, walletKeys, type Topup, type Wallet } from '../api';
import { releaseTopupKey, topupHelp, topupLabel } from '../model';
import { time, vnd } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';

export function TopupList({ walletMode }: { walletMode: Wallet['provider_mode'] }) {
  const q = useQuery(topupsQuery());
  const list = useMemo(() => q.data ?? [], [q.data]);
  useEffect(() => { releaseTopupKey(list.filter((t) => t.status === 'SUCCEEDED' || t.status === 'FAILED').map((t) => t.id)); }, [list]);
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-3" aria-labelledby="topups-h">
    <h2 id="topups-h" className="font-headline-sm text-headline-sm">Các lần nạp gần đây</h2>
    <QueryState pending={q.isPending} error={q.error} empty={!list.length} emptyText="Chưa có lần nạp nào.">
      <ul className="flex flex-col gap-3" data-testid="topup-list">{list.slice(0, 8).map((t) => <TopupItem key={t.id} t={t} walletMode={walletMode} />)}</ul>
    </QueryState>
  </section>;
}

function TopupItem({ t, walletMode }: { t: Topup; walletMode: Wallet['provider_mode'] }) {
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const providerLabel = t.provider_mode === 'SANDBOX' ? 'VNPAY' : walletMode === 'SIMULATED' ? 'Nạp mô phỏng' : 'Giao dịch cũ';
  const resume = async () => {
    setBusy(true); setError(null);
    try { const r = await resumeTopup(t.id); if (r.payment_url) { window.location.assign(r.payment_url); return; } await client.invalidateQueries({ queryKey: walletKeys.topups }); }
    catch (e) { setError(e as Error); await client.invalidateQueries({ queryKey: walletKeys.topups }); } finally { setBusy(false); }
  };
  return <li className="rounded-lg bg-surface-container p-3 flex flex-col gap-1.5" data-topup-status={t.status} data-topup-mode={t.provider_mode}>
    <div className="flex flex-wrap items-center justify-between gap-2"><strong className="tabular-nums">{vnd(t.amount)}</strong><Badge value={t.status} label={topupLabel(t.status, t.provider_mode, walletMode)} /></div>
    <p className="font-body-sm text-body-sm text-on-surface-variant">{topupHelp(t, walletMode)}</p>
    <p className="font-label-sm text-label-sm text-outline">{providerLabel} • tham chiếu <span className="font-mono [overflow-wrap:anywhere]">{t.merchant_reference}</span> • {time(t.initiated_at)}{t.expires_at && t.status === 'PENDING' ? ' • cổng mở đến ' + time(t.expires_at) : ''}</p>
    {t.status === 'PENDING' && t.resumable && <button type="button" className="nx-btn h-10 self-start" disabled={busy} onClick={() => void resume()}>{busy ? 'Đang mở cổng…' : 'Tiếp tục ở cổng VNPAY'}</button>}
    <ErrorMessage error={error} />
  </li>;
}
