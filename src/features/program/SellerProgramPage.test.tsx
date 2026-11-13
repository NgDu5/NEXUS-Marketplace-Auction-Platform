import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SellerProgramPage } from './pages/SellerProgramPage';
import type { ProgramOverview } from './types';

const overview = (level: number, verified: boolean): ProgramOverview => ({
  limits: { level, level_name: ['Mới', 'Đã xác minh', 'Tin cậy', 'Ưu tú'][level], verification_status: verified ? 'VERIFIED' : 'NONE', lot_cap: '5000000', day_cap: '10000000', withdraw_day_cap: '5000000', extra_hold_days: 4, level_slot_cap: 3, slots: 3,
    auction_fee_bps: 800, auction_min_fee: '5000', max_auto_relist: 1, package_code: 'NONE', package_expires_at: null },
  progress: { completed_orders: 1, complaints: 0, complaint_rate: 0, days_since_first_sale: 2, verified, enhanced: false, level_override: null, next_level: 1, next_level_needs: verified ? ['Hoàn tất thêm 2 đơn.'] : ['Hồ sơ người bán hiện không ở trạng thái xác minh.'] },
  offers: [
    { code: 'VIP', name: 'VIP', price: '199000', days: 30, slots: 10, auction_fee_bps: 800, max_auto_relist: 3, purchasable: true, reason: null },
    { code: 'PRO', name: 'Pro', price: '499000', days: 30, slots: 30, auction_fee_bps: 800, max_auto_relist: 5, purchasable: true, reason: null },
  ],
});

let current: ProgramOverview;
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn((url: string) => Promise.resolve(new Response(JSON.stringify(String(url).includes('payout-holds') ? [] : current), { status: 200, headers: { 'Content-Type': 'application/json' } }))));
});
afterEach(() => vi.unstubAllGlobals());

const mount = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><SellerProgramPage /></QueryClientProvider>);

describe('seller programme page', () => {
  it('shows an approved new seller their level and limits, says they are verified, and lets them buy a package at once', async () => {
    current = overview(0, true);
    mount();
    expect(await screen.findByTestId('level-card')).toHaveTextContent('Cấp 0');
    expect(screen.getByTestId('next-needs')).toHaveTextContent('Hoàn tất thêm 2 đơn');
    expect(screen.getByTestId('limits')).toHaveTextContent('5.000.000');
    expect(screen.getByTestId('limits')).toHaveTextContent('8% (tối thiểu');
    expect(screen.getByTestId('verification')).toHaveTextContent('Đã xác minh');
    expect(screen.queryByRole('button', { name: /Gửi yêu cầu xác minh/ })).toBeNull();
    expect(screen.getByRole('button', { name: /Mua gói VIP/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mua gói Pro/ })).toBeInTheDocument();
    expect(screen.getByTestId('offer-VIP')).not.toHaveTextContent('hoa hồng');
  });

  it('tells a seller whose verification was withdrawn to contact staff, without a request button', async () => {
    current = overview(0, false);
    mount();
    expect(await screen.findByTestId('verification')).toHaveTextContent('liên hệ nhân viên');
    expect(screen.queryByRole('button', { name: /Gửi yêu cầu xác minh/ })).toBeNull();
  });
});
