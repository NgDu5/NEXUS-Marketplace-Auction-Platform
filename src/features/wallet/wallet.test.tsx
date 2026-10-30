import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from '../../app/providers/SessionProvider';
import type { Topup } from './api';
import { TopupList } from './components/TopupList';
import { topupHelp, topupLabel } from './model';

const topup = (o: Partial<Topup>): Topup => ({ id: 'tp-1', status: 'PENDING', amount: '200000', provider_mode: 'SIMULATED', merchant_reference: 'NX-W-1', initiated_at: '2026-10-19T10:00:00Z', verified_at: null, failure_code: null, note: null, ...o });
const show = (list: Topup[]) => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(list), { status: 200, headers: { 'Content-Type': 'application/json' } })));
  sessionStorage.setItem('nexus.session', 't');
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><SessionProvider><TopupList /></SessionProvider></QueryClientProvider>);
};
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

describe('R02 provider mode vocabulary (server: SANDBOX | SIMULATED)', () => {
  it('a SIMULATED top-up is history of the old simulator: no promise of a gateway, no Support confirmation, no fake money', () => {
    const sim = topupHelp(topup({ provider_mode: 'SIMULATED' }));
    expect(sim).toMatch(/lịch sử/);
    expect(sim).toMatch(/không có tiền thật/);
    expect(sim).toMatch(/nạp mới qua VNPAY sandbox/);
    expect(sim).not.toMatch(/Hỗ trợ xác nhận|nhân viên Hỗ trợ/);
    expect(topupHelp(topup({ provider_mode: 'SIMULATED', status: 'UNKNOWN' }))).toBe(sim);
    expect(topupLabel('PENDING', 'SIMULATED')).toMatch(/Lịch sử mô phỏng/);
    expect(topupLabel('PENDING', 'SANDBOX')).toMatch(/VNPAY/);
    expect(topupHelp(topup({ provider_mode: 'SANDBOX', resumable: true }))).toMatch(/quay lại cổng VNPAY/);
    expect(topupHelp(topup({ provider_mode: 'SANDBOX', resumable: false }))).toMatch(/hết hạn/);
    expect(topupHelp(topup({ provider_mode: 'SANDBOX', status: 'UNKNOWN' }))).toMatch(/không mở lại cổng/);
  });
});

describe('R02/R06 top-up list', () => {
  it('SIMULATED pending: labelled as old simulator history, with no guide, no way to confirm and no gateway button', async () => {
    show([topup({})]);
    await waitFor(() => expect(screen.getByText(/Lịch sử mô phỏng cũ • tham chiếu/)).toBeInTheDocument());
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
