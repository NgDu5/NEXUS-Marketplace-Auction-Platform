import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { fundsKeys, requestWithdrawal } from '../api';
import { amountProblem, digitsOf, releaseWithdrawKey, withdrawKey } from '../model';
import type { Funds, Withdrawal } from '../types';
import { big, vnd } from '../../../shared/lib/format';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function WithdrawPanel({ funds }: { funds: Funds }) {
  const client = useQueryClient();
  const [amount, setAmount] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [done, setDone] = useState<Withdrawal | null>(null);
  const inFlight = useRef(false);
  const problem = amountProblem(amount, funds.available);
  const ready = !!amount && !problem && confirmed && !busy;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || inFlight.current) return;
    inFlight.current = true; setBusy(true); setError(null); setDone(null);
    try {
      const w = await requestWithdrawal(amount, withdrawKey(amount));
      releaseWithdrawKey();
      setDone(w); setAmount(''); setConfirmed(false);
    } catch (err) { setError(err as Error); }
    finally {
      inFlight.current = false; setBusy(false);
      await Promise.all([client.invalidateQueries({ queryKey: fundsKeys.funds }), client.invalidateQueries({ queryKey: fundsKeys.withdrawals })]);
    }
  };
  return <form onSubmit={(e) => void submit(e)} className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" aria-labelledby="withdraw-h" data-testid="withdraw-form">
    <h2 id="withdraw-h" className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="account_balance" className="text-primary" />Rút tiền (mô phỏng)</h2>
    <Notice tone="info" title="Chế độ mô phỏng">Đây là trình mô phỏng chi trả: không có ngân hàng thật, không có tiền thật được chuyển và không cần Admin duyệt. Bạn tự rút từ số dư khả dụng.</Notice>
    <label className="nx-label">Số tiền rút (VND)
      <input className="nx-input h-12 tabular-nums" inputMode="numeric" autoComplete="off" value={amount ? new Intl.NumberFormat('vi-VN').format(big(amount)) : ''} onChange={(e) => { setAmount(digitsOf(e.target.value)); setDone(null); }} placeholder="Từ 1.000 đến 100.000.000" aria-invalid={!!problem} aria-describedby="withdraw-hint" />
    </label>
    <div className="flex flex-wrap gap-2"><button type="button" className="nx-btn-secondary h-9 px-3" disabled={big(funds.available) < 1000n} onClick={() => setAmount(big(funds.available) > 100_000_000n ? '100000000' : big(funds.available).toString())}>Rút toàn bộ khả dụng ({vnd(funds.available)})</button></div>
    <p id="withdraw-hint" className={`font-body-sm text-body-sm ${problem ? 'text-error' : 'text-on-surface-variant'}`} role={problem ? 'alert' : undefined}>{problem ?? `Khả dụng: ${vnd(funds.available)}. Tiền được giữ ngay khi bạn gửi yêu cầu và chỉ được tính là đã rút khi PayoutSimulator xác nhận.`}</p>
    <label className="flex items-start gap-2 font-body-sm text-body-sm"><input type="checkbox" className="mt-1" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />Tôi hiểu đây là mô phỏng: không có tiền thật được chuyển vào tài khoản ngân hàng nào.</label>
    <ErrorMessage error={error} />
    <button type="submit" className="nx-btn h-12" disabled={!ready}>{busy ? 'Đang gửi yêu cầu…' : 'Gửi yêu cầu rút (mô phỏng)'}</button>
    {done && <Notice tone={done.status === 'FAILED' ? 'warn' : 'ok'} title={`Yêu cầu rút ${vnd(done.amount)}`}><span data-testid="withdraw-result">{done.status === 'SUCCEEDED' ? 'PayoutSimulator đã xác nhận (mô phỏng).' : done.status === 'FAILED' ? 'PayoutSimulator từ chối; số tiền đã được hoàn lại.' : 'Chưa có kết quả cuối; tiền đang được giữ, xem trạng thái ở danh sách bên cạnh.'}</span></Notice>}
  </form>;
}
