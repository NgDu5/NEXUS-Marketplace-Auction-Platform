import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { accountsQuery, walletKeys, withdraw, type Wallet, type Withdrawal } from '../api';
import { releaseWithdrawKey, withdrawKey } from '../model';
import { digitsOf } from '../model';
import { big, vnd } from '../../../shared/lib/format';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

/**
 * Takes the wallet balance out to a linked bank account. The bank is a simulator (no real money moves), but the request is handled like a real one: the amount leaves the balance at once and the bank answers
 * a few seconds later. The same account and amount keep one key until the request is accepted, so a double click is one withdrawal.
 */
export function WithdrawPanel({ wallet }: { wallet: Wallet }) {
  const client = useQueryClient();
  const accounts = useQuery(accountsQuery());
  const list = accounts.data ?? [];
  const [account, setAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [accepted, setAccepted] = useState<Withdrawal | null>(null);
  const chosen = account || list[0]?.id || '';
  const min = big(wallet.min_withdraw), balance = big(wallet.balance);
  const value = amount ? big(amount) : 0n;
  const invalid = amount !== '' && (value < min || value > balance);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || invalid || busy || !chosen) return;
    setBusy(true); setError(null); setAccepted(null);
    try {
      const w = await withdraw(chosen, amount, withdrawKey(chosen, amount));
      releaseWithdrawKey(); setAmount(''); setAccepted(w);
      await client.invalidateQueries({ queryKey: walletKeys.wallet });
    } catch (err) { setError(err as Error); } finally { setBusy(false); }
  };
  return <form onSubmit={(e) => void submit(e)} className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" aria-labelledby="withdraw-h" data-testid="withdraw-form">
    <h2 id="withdraw-h" className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="payments" className="text-primary" />Rút tiền về ngân hàng</h2>
    {!list.length
      ? <p className="font-body-sm text-body-sm text-on-surface-variant">Liên kết một tài khoản ngân hàng ở khối bên cạnh để rút tiền.</p>
      : <>
        <label className="nx-label">Tài khoản nhận
          <select className="nx-input min-h-11" value={chosen} onChange={(e) => setAccount(e.target.value)}>{list.map((a) => <option key={a.id} value={a.id}>{a.bank_name} {a.account_number} · {a.account_holder}</option>)}</select>
        </label>
        <label className="nx-label">Số tiền rút (VND)
          <input className="nx-input h-12 tabular-nums" inputMode="numeric" autoComplete="off" value={amount ? new Intl.NumberFormat('vi-VN').format(big(amount)) : ''} onChange={(e) => setAmount(digitsOf(e.target.value))}
            placeholder={`Từ ${new Intl.NumberFormat('vi-VN').format(min)}`} aria-invalid={invalid} aria-describedby="withdraw-hint" />
        </label>
        {balance >= min && <div className="flex flex-wrap gap-2" role="group" aria-label="Số tiền gợi ý">
          <button type="button" className="nx-btn-secondary h-9 px-3" onClick={() => setAmount(balance.toString())}>Rút hết {vnd(balance)}</button>
        </div>}
        <p id="withdraw-hint" className={`font-body-sm text-body-sm ${invalid ? 'text-error' : 'text-on-surface-variant'}`} role={invalid ? 'alert' : undefined}>
          {invalid ? (value < min ? `Số tiền rút tối thiểu là ${vnd(min)}.` : `Số dư ví chỉ còn ${vnd(balance)}.`) : `Tối thiểu ${vnd(min)}, tối đa ${vnd(wallet.daily_withdraw_limit)} mỗi ngày. Tiền được trừ khỏi số dư ngay khi bạn gửi lệnh.`}
        </p>
        <ErrorMessage error={error} />
        <button type="submit" className="nx-btn h-12" disabled={!amount || invalid || busy}>{busy ? 'Đang gửi lệnh rút…' : 'Rút tiền'}</button>
        {accepted && <Notice tone="info" title="Đã nhận lệnh rút">Ngân hàng đang xử lý. Theo dõi trạng thái ở danh sách lệnh rút gần đây; thường chỉ mất vài giây.</Notice>}
      </>}
    <p className="font-label-sm text-label-sm text-outline">Chế độ demo: ngân hàng là mô phỏng, không có tiền thật chuyển đi.</p>
  </form>;
}
