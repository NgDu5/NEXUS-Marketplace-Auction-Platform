import { useQuery } from '@tanstack/react-query';
import { accountsQuery, banksQuery, linkAccount, unlinkAccount, withdrawKeys } from '../api';
import { ActionButton, ActionForm } from '../../../shared/ui/Actions';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

/**
 * The Buyer's linked bank accounts. The holder name is the one the bank shows for the number, and it has to be the account owner's: the Buyer cannot make up a name. Up to three accounts.
 */
export function BankAccountsPanel() {
  const banks = useQuery(banksQuery());
  const accounts = useQuery(accountsQuery());
  const list = accounts.data ?? [];
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" aria-labelledby="bank-accounts-h" data-testid="bank-accounts">
    <h2 id="bank-accounts-h" className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="account_balance" className="text-primary" />Tài khoản ngân hàng nhận tiền</h2>
    <QueryState pending={accounts.isPending} error={accounts.error} empty={!list.length} emptyText="Chưa liên kết tài khoản nào. Liên kết một tài khoản đứng tên bạn để rút tiền.">
      <ul className="flex flex-col gap-2" data-testid="bank-account-list">{list.map((a) => <li key={a.id} className="rounded-lg bg-surface-container p-3 flex flex-wrap items-center justify-between gap-2" data-account={a.id}>
        <div className="flex flex-col"><strong>{a.bank_name} · <span className="tabular-nums">{a.account_number}</span></strong><span className="font-body-sm text-body-sm text-on-surface-variant">Chủ tài khoản: {a.account_holder}</span></div>
        <ActionButton className="nx-btn-secondary h-9 px-3" icon="link_off" refresh={[withdrawKeys.accounts]} confirm="Gỡ tài khoản này?" successText={null} work={() => unlinkAccount(a.id)}>Gỡ</ActionButton>
      </li>)}</ul>
    </QueryState>
    {list.length < 3 && <ActionForm label="Liên kết tài khoản" icon="add_link" refresh={[withdrawKeys.accounts]} successText="Đã liên kết. Tên chủ tài khoản là tên ngân hàng báo."
      onSubmit={(b) => linkAccount(b.bankCode, b.accountNumber.replace(/\s/g, ''), b.accountHolder.trim())} className="border-t border-outline-variant/30 pt-4">
      <label className="nx-label">Ngân hàng
        <select className="nx-input min-h-11" name="bankCode" defaultValue="" required>
          <option value="" disabled>Chọn ngân hàng</option>
          {(banks.data ?? []).map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
        </select>
      </label>
      <label className="nx-label">Số tài khoản
        <input className="nx-input h-11 tabular-nums" name="accountNumber" inputMode="numeric" autoComplete="off" pattern="[0-9 ]{6,24}" title="6 đến 19 chữ số" required />
      </label>
      <label className="nx-label">Tên chủ tài khoản (không bắt buộc)
        <input className="nx-input h-11" name="accountHolder" autoComplete="off" maxLength={100} placeholder="Để trống: dùng tên ngân hàng báo" aria-describedby="holder-hint" />
        <span id="holder-hint" className="font-body-sm text-body-sm text-on-surface-variant">Tài khoản phải đứng tên chính chủ. Nếu bạn nhập, tên phải khớp với tên ngân hàng báo.</span>
      </label>
    </ActionForm>}
    <details className="font-body-sm text-body-sm text-on-surface-variant" data-testid="bank-demo-hint">
      <summary className="cursor-pointer">Số tài khoản thử trong bản demo</summary>
      <ul className="list-disc pl-5 mt-2 flex flex-col gap-1">
        <li>Số bất kỳ: ngân hàng xác nhận sau 5 đến 10 giây.</li>
        <li>Số kết thúc bằng 000: ngân hàng từ chối, tiền được hoàn lại vào ví.</li>
        <li>Số kết thúc bằng 999: ngân hàng không trả lời, tiền vẫn được giữ và được xác nhận khi hỏi lại sau khoảng 30 giây.</li>
        <li>Số kết thúc bằng 111: ngân hàng không có tài khoản này nên không liên kết được.</li>
      </ul>
    </details>
  </section>;
}
