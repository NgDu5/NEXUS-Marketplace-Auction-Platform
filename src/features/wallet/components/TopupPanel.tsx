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
  const min = big(wallet.min_topup), max = big(wallet.max_topup);
  const value = amount ? big(amount) : 0n;
  const invalid = amount !== '' && (value < min || value > max);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || invalid || busy) return;
    setBusy(true); setError(null);
    try {
      const topup = await startTopup(amount, topupKey(amount));
      rememberTopup(amount, topup.id);
      await client.invalidateQueries({ queryKey: walletKeys.topups });
      if (topup.provider_mode === 'SANDBOX' && topup.payment_url) { setRedirecting(true); window.location.assign(topup.payment_url); return; }
      setCreated(topup);
    } catch (err) { setError(err as Error); } finally { setBusy(false); }
  };
  return <form onSubmit={(e) => void submit(e)} className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" aria-labelledby="topup-h" data-testid="topup-form">
    <h2 id="topup-h" className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="add_card" className="text-primary" />{simulated ? 'Nạp ví (mô phỏng)' : 'Nạp ví qua VNPAY sandbox'}</h2>
    {simulated && <Notice tone="info" title="Chế độ mô phỏng">Máy chủ đang chạy không có cổng VNPAY. Bạn tạo yêu cầu nạp, sau đó nhân viên Hỗ trợ xác nhận kết quả; bạn sẽ không được chuyển sang trang thanh toán nào.</Notice>}
    <label className="nx-label">Số tiền nạp (VND)
      <input className="nx-input h-12 tabular-nums" inputMode="numeric" autoComplete="off" value={amount ? new Intl.NumberFormat('vi-VN').format(big(amount)) : ''} onChange={(e) => setAmount(digitsOf(e.target.value))} placeholder={`Từ ${new Intl.NumberFormat('vi-VN').format(min)} đến ${new Intl.NumberFormat('vi-VN').format(max)}`} aria-invalid={invalid} aria-describedby="topup-hint" />
    </label>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Số tiền gợi ý">{QUICK.filter((q) => big(q) >= min && big(q) <= max).map((q) => <button key={q} type="button" onClick={() => setAmount(q)} className={amount === q ? 'nx-btn h-9 px-3' : 'nx-btn-secondary h-9 px-3'}>{vnd(q)}</button>)}</div>
    <p id="topup-hint" className={`font-body-sm text-body-sm ${invalid ? 'text-error' : 'text-on-surface-variant'}`} role={invalid ? 'alert' : undefined}>{invalid ? `Số tiền nạp phải từ ${vnd(min)} đến ${vnd(max)}.` : simulated ? 'Tiền chỉ được cộng vào ví khi Hỗ trợ xác nhận lần nạp mô phỏng này.' : 'Tiền chỉ được cộng vào ví sau khi máy chủ xác minh kết quả từ VNPAY, không dựa vào trang trả về của trình duyệt.'}</p>
    <ErrorMessage error={error} />
    <button type="submit" className="nx-btn h-12" disabled={!amount || invalid || busy || redirecting}>{redirecting ? 'Đang chuyển tới cổng VNPAY…' : busy ? 'Đang tạo yêu cầu nạp…' : simulated ? 'Tạo yêu cầu nạp (mô phỏng)' : 'Nạp ví qua VNPAY'}</button>
    {created && <Notice tone="ok" title="Đã tạo yêu cầu nạp mô phỏng">Số dư chưa thay đổi. Mã lần nạp <span className="font-mono">{created.id}</span> đang chờ nhân viên Hỗ trợ xác nhận; hướng dẫn nằm ở danh sách bên cạnh.</Notice>}
  </form>;
}
