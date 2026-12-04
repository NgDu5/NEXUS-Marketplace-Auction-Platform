import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from '../../app/providers/SessionProvider';
import { PaymentReturnPage } from './pages/PaymentReturnPage';

const check = (outcome: string) => ({ valid: true, reference: 'NXP1', order_id: 'o-1', outcome, order_status: 'AWAITING_PAYMENT', flow: 'ORDER_PAYMENT', topup_id: null });
const order = (status: string, payments: { status: string }[] = []) => ({ id: 'o-1', status, payments });
function mount(returned: unknown, orderStatus: string, payments: { status: string }[] = []) {
  vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    const body = url.includes('/integrations/payment/VNPAY/return') ? returned : order(orderStatus, payments);
    return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }));
  sessionStorage.setItem('nexus.session', 't');
  window.location.hash = '#/payment-return?vnp_ResponseCode=00';
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><SessionProvider><PaymentReturnPage /></SessionProvider></QueryClientProvider>);
}
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

describe('payment return page (order payment)', () => {
  it('gateway "00" while the server has not confirmed yet: says the gateway reported success, never "failed"', async () => {
    mount(check('AWAITING_CONFIRMATION'), 'AWAITING_PAYMENT');
    await waitFor(() => expect(screen.getByText('Cổng thanh toán báo thành công')).toBeInTheDocument());
    expect(screen.queryByText(/chưa hoàn tất/i)).toBeNull();
  });
  it('shows success only from the server own order status (PAID)', async () => {
    mount(check('AWAITING_CONFIRMATION'), 'PAID');
    await waitFor(() => expect(screen.getByText('Thanh toán thành công')).toBeInTheDocument());
  });
  it('cancelled or failed at the gateway: the order is kept, the buyer can retry', async () => {
    mount(check('CANCELLED'), 'AWAITING_PAYMENT');
    await waitFor(() => expect(screen.getByText('Bạn đã hủy thanh toán')).toBeInTheDocument());
  });
  it('a refused payment (not a cancel) says it did not complete', async () => {
    mount(check('FAILED'), 'AWAITING_PAYMENT');
    await waitFor(() => expect(screen.getByText('Thanh toán chưa hoàn tất')).toBeInTheDocument());
  });
});

describe('payment return page reopened after the order moved on', () => {
  it.each(['PAID', 'PREPARING', 'IN_DELIVERY', 'DELIVERED', 'COMPLETED'])('%s: money was collected, never "waiting for confirmation"', async (status) => {
    mount(check('AWAITING_CONFIRMATION'), status, [{ status: 'SUCCEEDED' }]);
    await waitFor(() => expect(screen.getByText('Thanh toán thành công')).toBeInTheDocument());
    expect(screen.queryByText('Cổng thanh toán báo thành công')).toBeNull();
    expect(screen.queryByText(/chưa hoàn tất/i)).toBeNull();
  });
  it('REFUNDED: collected earlier, now refunded, and the refund is stated as a VNPAY sandbox refund, not a simulation', async () => {
    mount(check('AWAITING_CONFIRMATION'), 'REFUNDED', [{ status: 'SUCCEEDED' }]);
    await waitFor(() => expect(screen.getByText('Đơn đã được hoàn tiền')).toBeInTheDocument());
    expect(screen.getByText(/cộng vào ví NEXUS của người mua/)).toBeInTheDocument();
    expect(screen.queryByText(/mô phỏng/i)).toBeNull();
    expect(screen.queryByText('Thanh toán thành công')).toBeNull();
    expect(screen.queryByText('Cổng thanh toán báo thành công')).toBeNull();
  });
  it('CANCELLED after a successful payment: payment recorded, refund owed (not shown as plain unpaid)', async () => {
    mount(check('AWAITING_CONFIRMATION'), 'CANCELLED', [{ status: 'SUCCEEDED' }]);
    await waitFor(() => expect(screen.getByText('Đơn đã hủy sau khi đã thu tiền')).toBeInTheDocument());
    expect(screen.queryByText('Thanh toán thành công')).toBeNull();
  });
  it('CANCELLED with no collected payment is NOT treated as paid, whatever the old gateway outcome said', async () => {
    mount(check('AWAITING_CONFIRMATION'), 'CANCELLED', [{ status: 'FAILED' }]);
    await waitFor(() => expect(screen.getByText('Đơn đã hủy, chưa thu tiền')).toBeInTheDocument());
    expect(screen.queryByText('Thanh toán thành công')).toBeNull();
    expect(screen.queryByText('Cổng thanh toán báo thành công')).toBeNull();
  });
});
