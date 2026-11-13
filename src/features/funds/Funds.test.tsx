import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Funds, Withdrawal } from './types';
import { BalancesGrid } from './components/BalancesGrid';
import { WithdrawPanel } from './components/WithdrawPanel';
import { amountProblem, digitsOf, isOpenWithdrawal, releaseWithdrawKey, withdrawKey } from './model';
import { NAV } from '../../app/layouts/nav';
import { resolveRoute } from '../../app/routes';

const funds: Funds = { currency: 'VND', pending: '114000', held: '228000', available: '500000', withdrawing: '20000', withdrawn: '70000', demo: true, as_of: '2026-10-23T10:00:00Z' };
const withdrawal = (status: Withdrawal['status'], extra: Partial<Withdrawal> = {}): Withdrawal => ({
  id: 'w1', amount: '100000', status, provider: 'PAYOUT_SIMULATOR', demo: true, notice: 'DEMO', provider_reference: null, failure_reason: null, created_at: '2026-10-23T10:00:00Z', completed_at: null, ...extra,
});

const calls: { url: string; init: RequestInit }[] = [];
let answer: () => Promise<Response>;
const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));

beforeEach(() => {
  calls.length = 0;
  sessionStorage.clear();
  answer = () => json(withdrawal('SUCCEEDED'));
  vi.stubGlobal('fetch', vi.fn((url: string, init: RequestInit) => { calls.push({ url, init }); return answer(); }));
});

const mount = () => render(<QueryClientProvider client={new QueryClient()}><WithdrawPanel funds={funds} /></QueryClientProvider>);
const type = (value: string) => fireEvent.change(screen.getByLabelText(/Số tiền rút/), { target: { value } });

describe('seller funds', () => {
  it('hides the five balances like a banking app until the eye is pressed, and remembers the choice', () => {
    window.localStorage.removeItem('nexus.balance_hidden');
    render(<BalancesGrid funds={funds} />);
    for (const k of ['available', 'pending', 'held', 'withdrawing', 'withdrawn']) expect(screen.getByTestId('balance-' + k)).toHaveTextContent('••••••');
    fireEvent.click(screen.getByTestId('balance-toggle'));
    for (const [k, v] of Object.entries({ available: '500.000', pending: '114.000', held: '228.000', withdrawing: '20.000', withdrawn: '70.000' })) expect(screen.getByTestId('balance-' + k)).toHaveTextContent(v);
    expect(window.localStorage.getItem('nexus.balance_hidden')).toBe('false');
    fireEvent.click(screen.getByTestId('balance-toggle'));
    expect(window.localStorage.getItem('nexus.balance_hidden')).toBe('true');
    expect(screen.getByTestId('balance-available')).toHaveTextContent('••••••');
  });



  it('refuses amounts below the minimum, above the maximum and above the available balance', () => {
    expect(amountProblem('', '500000')).toBeNull();
    expect(amountProblem('999', '500000')).toMatch(/tối thiểu/);
    expect(amountProblem('100000001', '999999999')).toMatch(/tối đa/);
    expect(amountProblem('500001', '500000')).toMatch(/vượt quá/);
    expect(amountProblem('500000', '500000')).toBeNull();
    expect(digitsOf('1.000.000 ₫')).toBe('1000000');
  });

  it('keeps one idempotency key per intent until the server answered', () => {
    const k = withdrawKey('100000');
    expect(withdrawKey('100000')).toBe(k);
    expect(withdrawKey('200000')).not.toBe(k);
    releaseWithdrawKey();
    expect(withdrawKey('200000')).not.toBe(k);
  });

  it('needs the simulation confirmation, then sends one request with an Idempotency-Key', async () => {
    mount();
    type('100000');
    const submit = screen.getByRole('button', { name: /Gửi yêu cầu rút/ });
    expect(submit).toBeDisabled();
    fireEvent.click(screen.getByLabelText(/Tôi xác nhận gửi yêu cầu rút/));
    expect(submit).toBeEnabled();
    fireEvent.click(submit);
    fireEvent.click(submit);
    await waitFor(() => expect(screen.getByTestId('withdraw-result')).toHaveTextContent('đã hoàn tất'));
    const posts = calls.filter((c) => c.init.method === 'POST');
    expect(posts).toHaveLength(1);
    expect(posts[0].url).toContain('/seller/withdrawals');
    expect(JSON.parse(String(posts[0].init.body))).toEqual({ amount: '100000' });
    expect(new Headers(posts[0].init.headers).get('Idempotency-Key')).toMatch(/^withdraw:/);
  });

  it('after a lost answer a retry of the same amount reuses the key', async () => {
    mount();
    answer = () => Promise.reject(new TypeError('network'));
    type('100000');
    fireEvent.click(screen.getByLabelText(/Tôi xác nhận gửi yêu cầu rút/));
    fireEvent.click(screen.getByRole('button', { name: /Gửi yêu cầu rút/ }));
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    answer = () => json(withdrawal('SUCCEEDED'));
    fireEvent.click(screen.getByRole('button', { name: /Gửi yêu cầu rút/ }));
    await waitFor(() => expect(screen.getByTestId('withdraw-result')).toBeInTheDocument());
    const keys = calls.filter((c) => c.init.method === 'POST').map((c) => new Headers(c.init.headers).get('Idempotency-Key'));
    expect(keys).toHaveLength(2);
    expect(keys[0]).toBe(keys[1]);
  });

  it('says an UNKNOWN or FAILED outcome in words and treats only PROCESSING/UNKNOWN as open', async () => {
    answer = () => json(withdrawal('UNKNOWN'));
    mount();
    type('100000');
    fireEvent.click(screen.getByLabelText(/Tôi xác nhận gửi yêu cầu rút/));
    fireEvent.click(screen.getByRole('button', { name: /Gửi yêu cầu rút/ }));
    await waitFor(() => expect(screen.getByTestId('withdraw-result')).toHaveTextContent('tiền đang được giữ'));
    expect(['PROCESSING', 'UNKNOWN', 'SUCCEEDED', 'FAILED'].map((s) => isOpenWithdrawal({ status: s as Withdrawal['status'] }))).toEqual([true, true, false, false]);
  });

  it('a Seller menu has funds and the report but no top-up, and the funds routes need the seller permission', () => {
    const items = NAV.seller.groups.flatMap((g) => g.items);
    expect(items.map((i) => i.to)).toEqual(expect.arrayContaining(['seller/funds', 'seller/reports']));
    expect(items.some((i) => i.to === 'wallet' || i.to === 'cart' || i.to === 'auction-wins')).toBe(false);
    for (const path of [['seller', 'funds'], ['seller', 'reports']]) {
      const route = resolveRoute(path);
      expect(route && route.kind === 'private' && route.need).toEqual(['PAYABLE.VIEW']);
    }
  });
});
