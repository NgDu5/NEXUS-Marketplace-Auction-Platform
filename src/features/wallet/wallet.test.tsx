import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from '../../app/providers/SessionProvider';
import type { Topup, Wallet } from './api';
import { TopupList } from './components/TopupList';
import { TopupPanel } from './components/TopupPanel';
import { topupHelp, topupLabel } from './model';

const topup = (o: Partial<Topup>): Topup => ({ id: 'tp-1', status: 'PENDING', amount: '200000', provider_mode: 'SIMULATED', merchant_reference: 'NX-W-1', initiated_at: '2026-10-19T10:00:00Z', verified_at: null, failure_code: null, note: null, ...o });
const show = (list: Topup[], walletMode: Wallet['provider_mode'] = 'SANDBOX') => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(list), { status: 200, headers: { 'Content-Type': 'application/json' } })));
  sessionStorage.setItem('nexus.session', 't');
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><SessionProvider><TopupList walletMode={walletMode} /></SessionProvider></QueryClientProvider>);
};
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

describe('R02 provider mode vocabulary (server: SANDBOX | SIMULATED)', () => {
  const wallet = (provider_mode: Wallet['provider_mode']): Wallet => ({ id: 'wallet', currency: 'VND', balance: '0', min_topup: '10000', max_topup: '1000000', provider_mode, demo: true, notice: '', min_withdraw: '10000', daily_withdraw_limit: '20000000', withdrawing: '0' });
  it('offers the VNPAY top-up when the server has VNPAY', () => {
    render(<QueryClientProvider client={new QueryClient()}><TopupPanel wallet={wallet('SANDBOX')} /></QueryClientProvider>);
    expect(screen.getByRole('button', { name: 'Nạp ví qua VNPAY' })).toBeInTheDocument();
    expect(screen.queryByText(/mô phỏng|vnpay\.env/i)).toBeNull();
  });
  it('without VNPAY it says so and creates no top-up that nobody could ever confirm', () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    render(<QueryClientProvider client={new QueryClient()}><TopupPanel wallet={wallet('SIMULATED')} /></QueryClientProvider>);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '200000' } });
    expect(screen.getByRole('button', { name: 'Nạp ví chưa dùng được' })).toBeDisabled();
    fireEvent.submit(screen.getByTestId('topup-form'));
    expect(screen.getByText(/chưa cài đặt VNPAY/)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
  it('a SIMULATED top-up is history of the old simulator: no promise of a gateway, no Support confirmation, no fake money', () => {
    const sim = topupHelp(topup({ provider_mode: 'SIMULATED' }), 'SANDBOX');
    expect(sim).toMatch(/Giao dịch cũ/);
    expect(sim).toMatch(/Số dư không đổi/);
    expect(sim).toMatch(/lần nạp mới qua VNPAY/);
    expect(sim).not.toMatch(/Hỗ trợ xác nhận|nhân viên Hỗ trợ/);
    expect(topupHelp(topup({ provider_mode: 'SIMULATED', status: 'UNKNOWN' }), 'SANDBOX')).toBe(sim);
    expect(topupLabel('PENDING', 'SIMULATED', 'SANDBOX')).toMatch(/Giao dịch cũ/);
    expect(topupLabel('PENDING', 'SANDBOX', 'SANDBOX')).toMatch(/VNPAY/);
    expect(topupHelp(topup({ provider_mode: 'SANDBOX', resumable: true }), 'SANDBOX')).toMatch(/quay lại cổng VNPAY/);
    expect(topupHelp(topup({ provider_mode: 'SANDBOX', resumable: false }), 'SANDBOX')).toMatch(/hết hạn/);
    expect(topupHelp(topup({ provider_mode: 'SANDBOX', status: 'UNKNOWN' }), 'SANDBOX')).toMatch(/không mở lại cổng/);
  });
});

describe('R02/R06 top-up list', () => {
  it('SIMULATED in demo mode: shows pending confirmation and no VNPAY action', async () => {
    show([topup({})], 'SIMULATED');
    expect(await screen.findByText('Chờ xác nhận mô phỏng')).toBeInTheDocument();
    expect(screen.getByText(/Nạp mô phỏng • tham chiếu/)).toBeInTheDocument();
    expect(screen.queryByText(/Giao dịch cũ/)).toBeNull();
    expect(screen.queryByRole('button', { name: /cổng VNPAY/ })).toBeNull();
  });
  it('SIMULATED pending: labelled as old simulator history, with no guide, no way to confirm and no gateway button', async () => {
    show([topup({})]);
    await waitFor(() => expect(screen.getByText(/Giao dịch cũ • tham chiếu/)).toBeInTheDocument());
    expect(screen.queryByTestId('simulator-guide')).toBeNull();
    expect(screen.queryByTestId('topup-id')).toBeNull();
    expect(screen.queryByText(/\/demo\/wallet-topups/)).toBeNull();
    expect(screen.queryByRole('button', { name: /Mô phỏng thành công|Xác nhận/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /cổng VNPAY/ })).toBeNull();
  });
  it('SANDBOX pending and still valid: offers the way back to the gateway for the same top-up', async () => {
    show([topup({ provider_mode: 'SANDBOX', merchant_reference: 'NXW1', resumable: true, expires_at: '2026-10-19T10:15:00Z' })]);
    await waitFor(() => expect(screen.getByRole('button', { name: /Tiếp tục ở cổng VNPAY/ })).toBeInTheDocument());
    expect(screen.queryByTestId('simulator-guide')).toBeNull();
  });
  it('SANDBOX pending but expired, or UNKNOWN: no way back, only the reconciliation explanation', async () => {
    show([topup({ id: 'a', provider_mode: 'SANDBOX', resumable: false, expires_at: '2026-10-19T10:15:00Z' }), topup({ id: 'b', provider_mode: 'SANDBOX', status: 'UNKNOWN', resumable: false })]);
    await waitFor(() => expect(screen.getAllByText(/đối soát|hết hạn/).length).toBeGreaterThan(0));
    expect(screen.queryByRole('button', { name: /Tiếp tục ở cổng VNPAY/ })).toBeNull();
  });
});
