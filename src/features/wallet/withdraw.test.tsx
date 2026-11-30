import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { BankAccount, Wallet, Withdrawal } from './api';
import { BankAccountsPanel } from './components/BankAccountsPanel';
import { WithdrawPanel } from './components/WithdrawPanel';
import { WithdrawalList } from './components/WithdrawalList';
import { releaseWithdrawKey, withdrawKey, withdrawalHelp } from './model';

const wallet = (o: Partial<Wallet> = {}): Wallet => ({ id: 'w', currency: 'VND', balance: '150000', min_topup: '10000', max_topup: '50000000', provider_mode: 'SANDBOX', demo: true, notice: '', min_withdraw: '10000', daily_withdraw_limit: '20000000', withdrawing: '0', ...o });
const account: BankAccount = { id: 'acc-1', bank_code: 'VCB', bank_name: 'Vietcombank', account_number: '****6789', account_holder: 'Nguyễn Hoàng An', created_at: '2026-11-20T03:00:00Z' };
const withdrawal = (o: Partial<Withdrawal>): Withdrawal => ({ id: 'wd-1', status: 'PROCESSING', amount: '40000', bank_code: 'VCB', bank_name: 'Vietcombank', account_number: '****6789', account_holder: 'Nguyễn Hoàng An', reference: 'NXWD1', requested_at: '2026-11-20T03:00:00Z', ...o });
const wrap = (node: React.ReactNode) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{node}</QueryClientProvider>;
const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

describe('withdrawing the wallet to a bank (simulated bank, real handling)', () => {
  it('without a linked account the form asks the Buyer to link one first and never offers to send', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json([])));
    render(wrap(<WithdrawPanel wallet={wallet()} />));
    expect(await screen.findByText(/Liên kết một tài khoản ngân hàng/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Rút tiền' })).toBeNull();
    expect(screen.getByText(/không có tiền thật chuyển đi/)).toBeInTheDocument();
  });

  it('refuses an amount under the minimum or above the balance before anything is sent, then sends the accepted amount once with an idempotency key', async () => {
    const calls: { url: string; body: unknown; key: string | null }[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      if (init?.method === 'POST') { calls.push({ url, body: JSON.parse(String(init.body)), key: new Headers(init.headers).get('Idempotency-Key') }); return json(withdrawal({})); }
      return json([account]);
    }));
    render(wrap(<WithdrawPanel wallet={wallet()} />));
    const amount = await screen.findByLabelText(/Số tiền rút/);
    fireEvent.change(amount, { target: { value: '5000' } });
    expect(screen.getByRole('alert').textContent).toMatch(/tối thiểu/);
    expect(screen.getByRole('button', { name: 'Rút tiền' })).toBeDisabled();
    fireEvent.change(amount, { target: { value: '900000' } });
    expect(screen.getByRole('alert').textContent).toMatch(/Số dư ví chỉ còn/);
    expect(screen.getByRole('button', { name: 'Rút tiền' })).toBeDisabled();
    fireEvent.change(amount, { target: { value: '40000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Rút tiền' }));
    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0].url).toContain('/wallet/withdrawals');
    expect(calls[0].body).toEqual({ accountId: 'acc-1', amount: '40000' });
    expect(calls[0].key).toMatch(/^withdraw:/);
    expect(await screen.findByText('Đã nhận lệnh rút')).toBeInTheDocument();
  });

  it('the same account and amount keep one key until it is released, a different amount gets a new one', () => {
    const a = withdrawKey('acc-1', '40000');
    expect(withdrawKey('acc-1', '40000')).toBe(a);
    expect(withdrawKey('acc-1', '50000')).not.toBe(a);
    releaseWithdrawKey();
    expect(withdrawKey('acc-1', '50000')).not.toBe(withdrawKey('acc-2', '50000'));
  });

  it('every state of a withdrawal is explained: held while the bank works, held and not lost when unknown, done with no real money, refused with the money back', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json([withdrawal({ id: 'a' }), withdrawal({ id: 'b', status: 'UNKNOWN' }), withdrawal({ id: 'c', status: 'SUCCEEDED', bank_transaction_id: 'SIMBANK-1', finished_at: '2026-11-20T03:00:08Z' }),
      withdrawal({ id: 'd', status: 'FAILED', failure_code: 'ACCOUNT_CLOSED', note: 'Ngân hàng từ chối: tài khoản nhận đã đóng', finished_at: '2026-11-20T03:00:08Z' })])));
    render(wrap(<WithdrawalList />));
    expect(await screen.findByTestId('withdrawal-list')).toBeInTheDocument();
    expect(screen.getByText('Ngân hàng đang xử lý')).toBeInTheDocument();
    expect(screen.getByText('Chưa rõ kết quả')).toBeInTheDocument();
    expect(screen.getByText('Đã chuyển')).toBeInTheDocument();
    expect(screen.getByText('Không thành công')).toBeInTheDocument();
    expect(withdrawalHelp({ status: 'UNKNOWN' })).toMatch(/chưa mất/);
    expect(withdrawalHelp({ status: 'SUCCEEDED' })).toMatch(/không có tiền thật/);
    expect(withdrawalHelp({ status: 'FAILED', note: 'Ngân hàng từ chối: tài khoản nhận đã đóng' })).toMatch(/đã đóng.*hoàn lại vào ví/);
    expect(screen.getByText(/giao dịch SIMBANK-1/)).toBeInTheDocument();
  });

  it('linking an account sends the bank, the number and no holder when it is left empty; the demo numbers are explained', async () => {
    const calls: { url: string; body: unknown }[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      if (init?.method === 'POST') { calls.push({ url, body: JSON.parse(String(init.body)) }); return json(account); }
      if (String(url).includes('/wallet/banks')) return json([{ code: 'VCB', name: 'Vietcombank' }, { code: 'TCB', name: 'Techcombank' }]);
      return json([]);
    }));
    render(wrap(<BankAccountsPanel />));
    await waitFor(() => expect(screen.getByRole('option', { name: 'Vietcombank' })).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText(/^Ngân hàng/), { target: { value: 'VCB' } });
    fireEvent.change(screen.getByLabelText(/^Số tài khoản/), { target: { value: '0123 456 789' } });
    fireEvent.click(screen.getByRole('button', { name: /Liên kết tài khoản/ }));
    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0].url).toContain('/wallet/bank-accounts');
    expect(calls[0].body).toEqual({ bankCode: 'VCB', accountNumber: '0123456789' });
    expect(screen.getByTestId('bank-demo-hint').textContent).toMatch(/000.*từ chối/);
    expect(screen.getByTestId('bank-demo-hint').textContent).toMatch(/999.*không trả lời/);
  });
});
