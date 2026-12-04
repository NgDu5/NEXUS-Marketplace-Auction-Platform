import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { startTopup, walletKeys, type Topup, type Wallet } from '../api';
import { digitsOf, rememberTopup, topupKey } from '../model';
import { big, vnd } from '../../../shared/lib/format';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

const QUICK = ['100000', '200000', '500000', '1000000'];

export function TopupPanel({ wallet }: { wallet: Wallet }) {
  const client = useQueryClient();
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const [created, setCreated] = useState<Topup | null>(null);
  const simulated = wallet.provider_mode === 'SIMULATED';
  // Without VNPAY credentials the server only runs the test simulator, which nothing on screen can confirm: do not create a top-up that stays pending for ever.
  const title = simulated ? 'Nạp ví chưa dùng được' : 'Nạp ví qua VNPAY';
  const hint = simulated
    ? 'Máy chủ này chưa cài đặt VNPAY nên chưa nạp tiền được. Người cài đặt cần thêm tệp vnpay.env rồi chạy lại.'
    : 'Tiền được cộng vào ví sau khi VNPAY xác nhận giao dịch.';
  const min = big(wallet.min_topup), max = big(wallet.max_topup);
  const value = amount ? big(amount) : 0n;
  const invalid = amount !== '' && (value < min || value > max);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (simulated || !amount || invalid || busy) return;
    setBusy(true); setError(null); setCreated(null);
    try {
      const topup = await startTopup(amount, topupKey(amount));
      rememberTopup(amount, topup.id);
      await client.invalidateQueries({ queryKey: walletKeys.topups });
      if (topup.provider_mode === 'SANDBOX' && topup.payment_url) { setRedirecting(true); window.location.assign(topup.payment_url); return; }
      setCreated(topup);
    } catch (err) { setError(err as Error); } finally { setBusy(false); }
  };
  return <form onSubmit={(e) => void submit(e)} className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" aria-labelledby="topup-h" data-testid="topup-form">
    <h2 id="topup-h" className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="add_card" className="text-primary" />{title}</h2>
    <label className="nx-label">Số tiền nạp (VND)
      <input className="nx-input h-12 tabular-nums" inputMode="numeric" autoComplete="off" value={amount ? new Intl.NumberFormat('vi-VN').format(big(amount)) : ''} onChange={(e) => setAmount(digitsOf(e.target.value))} placeholder={`Từ ${new Intl.NumberFormat('vi-VN').format(min)} đến ${new Intl.NumberFormat('vi-VN').format(max)}`} aria-invalid={invalid} aria-describedby="topup-hint" />
    </label>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Số tiền gợi ý">{QUICK.filter((q) => big(q) >= min && big(q) <= max).map((q) => <button key={q} type="button" onClick={() => setAmount(q)} className={amount === q ? 'nx-btn h-9 px-3' : 'nx-btn-secondary h-9 px-3'}>{vnd(q)}</button>)}</div>
    <p id="topup-hint" className={`font-body-sm text-body-sm ${invalid ? 'text-error' : 'text-on-surface-variant'}`} role={invalid ? 'alert' : undefined}>{invalid ? `Số tiền nạp phải từ ${vnd(min)} đến ${vnd(max)}.` : hint}</p>
    <ErrorMessage error={error} />
    <button type="submit" className="nx-btn h-12" disabled={simulated || !amount || invalid || busy || redirecting}>{redirecting ? 'Đang chuyển tới cổng VNPAY…' : busy ? 'Đang tạo yêu cầu nạp…' : title}</button>
    {created && <Notice tone="info" title="Đã có lần nạp">Xem trạng thái hoặc tiếp tục thanh toán trong danh sách các lần nạp gần đây.</Notice>}
  </form>;
}
