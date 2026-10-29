import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { OrderDetail } from '../orders/types';
import type { RefundRow } from './api';
import { PaymentAttempts } from './components/PaymentAttempts';
import { PaymentMethodChooser } from './components/PaymentMethodChooser';
import { RefundsPage } from './pages/RefundsPage';

vi.mock('../identity/hooks/useSession', () => ({ useSession: () => ({ can: () => true, me: { id: 'staff' } }) }));

const attempt = (id: string, provider_mode: string, status: string) => ({ id, attempt_number: 1, status, requested_amount: '150000', confirmed_amount: null, provider_transaction_id: null, merchant_reference: 'NXP' + id, provider_mode, initiated_at: '2026-10-29T10:00:00Z', reconciliation_due_at: null, verified_at: null });
const order = { id: 'o1', status: 'AWAITING_PAYMENT', payments: [attempt('a1', 'SANDBOX', 'PENDING'), attempt('a2', 'SIMULATED', 'PENDING'), attempt('a3', 'SIMULATED', 'UNKNOWN'), attempt('a4', 'SIMULATED', 'FAILED')] } as unknown as OrderDetail;
const wrap = (node: React.ReactNode) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{node}</QueryClientProvider>;
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

describe('VNPAY sandbox only: no fake payment controls', () => {
  it('even a staff member with every permission gets no simulate / reconcile / late-money buttons, and an old simulated attempt reads as history', () => {
    render(wrap(<PaymentAttempts order={order} buyer={false} />));
    expect(screen.queryByRole('button', { name: /Mô phỏng|Đối soát|Mất kết nối/ })).toBeNull();
    expect(screen.getAllByTestId('simulated-history')).toHaveLength(3);
    expect(screen.getAllByText(/Lịch sử mô phỏng cũ/).length).toBeGreaterThan(0);
    expect(screen.getByText(/kết quả do VNPAY báo về máy chủ/)).toBeInTheDocument();
    expect(screen.queryByText(/Support xác nhận|simulator ký/)).toBeNull();
  });

  it('the refund list has no hand-made result: a request at VNPAY is explained, never settled by a button', async () => {
    const row = (id: string, status: RefundRow['status'], provider_mode: RefundRow['provider_mode']): RefundRow => ({ id, order_id: 'o' + id, order_number: 'NX-' + id, amount: '150000', reason_code: 'COMPLAINT', status, requested_at: '2026-10-29T10:00:00Z', processed_at: null,
      failure_note: status === 'PROCESSING' ? 'VNPAY đã nhận yêu cầu hoàn tiền (mã 00, trạng thái 05) và đang xử lý' : null, requested_by: null, approved_by: null, case_id: null, provider_mode });
    const list = [row('1', 'REQUESTED', null), row('2', 'PROCESSING', 'SANDBOX'), row('3', 'UNKNOWN', 'SANDBOX'), row('4', 'SUCCEEDED', 'WALLET')];
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(list), { status: 200, headers: { 'Content-Type': 'application/json' } })));
    sessionStorage.setItem('nexus.session', 't');
    render(wrap(<RefundsPage />));
    await waitFor(() => expect(screen.getByTestId('refund-list')).toBeInTheDocument());
    expect(screen.getAllByTestId('refund-open-note')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /Duyệt hoàn tiền/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Đối soát|đã hoàn|thất bại/i })).toBeNull();
    expect(screen.getAllByTestId('refund-provider').map((n) => n.textContent)).toEqual(['VNPAY sandbox', 'VNPAY sandbox', 'Ví NEXUS']);
    expect(screen.getByRole('tab', { name: 'VNPAY đang xử lý' })).toBeInTheDocument();
    expect(screen.queryByText(/mô phỏng/i)).toBeNull();
  });

  const upgraded = (extra: Record<string, unknown> = {}) => ({ id: 'o2', status: 'AWAITING_PAYMENT', total_amount: '150000', payment_due_at: '2099-01-01T00:00:00Z', payments: [attempt('s1', 'SIMULATED', 'PENDING'), attempt('s2', 'SIMULATED', 'UNKNOWN')], ...extra }) as unknown as OrderDetail;

  it('an upgraded Buyer whose only open attempts are old simulated ones can still choose a method, and no wording is wrapped in literal quote marks', () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ balance: '0', provider_mode: 'SANDBOX' }), { status: 200, headers: { 'Content-Type': 'application/json' } })));
    render(wrap(<PaymentAttempts order={upgraded()} buyer />));
    expect(screen.getByTestId('payment-methods')).toBeInTheDocument();
    expect(screen.queryByTestId('payment-open-note')).toBeNull();
    expect(screen.getAllByTestId('simulated-history')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: /Tiếp tục thanh toán/ })).toBeNull();
    expect(screen.getByTestId('vnpay-option-note').textContent).not.toMatch(/^['"‘“]|['"’”]$/);
  });

  it('a real pending sandbox attempt still blocks a second method and offers to resume the SAME attempt', () => {
    render(wrap(<PaymentAttempts order={upgraded({ payments: [attempt('s1', 'SIMULATED', 'PENDING'), attempt('v1', 'SANDBOX', 'PENDING')] })} buyer />));
    expect(screen.queryByTestId('payment-methods')).toBeNull();
    expect(screen.getByTestId('payment-open-note')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tiếp tục thanh toán VNPAY \(lần #2\)/ })).toBeInTheDocument();
  });

  it.each([['an ordinary order', {}], ['an auction-winner order', { auction_id: 'au1', source: 'AUCTION' }]])('resume after a reload for %s asks the server to reopen that attempt by its id and goes to the new link', async (_label, extra) => {
    const calls: { url: string; method: string | undefined; key: string | null }[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
      calls.push({ url, method: init.method, key: new Headers(init.headers).get('Idempotency-Key') });
      return new Response(JSON.stringify({ id: 'v1', status: 'PENDING', provider_mode: 'SANDBOX', payment_url: 'about:blank#resumed' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }));
    const assign = vi.fn();
    vi.stubGlobal('location', { ...window.location, assign });
    render(wrap(<PaymentAttempts order={upgraded({ ...extra, payments: [attempt('s1', 'SIMULATED', 'FAILED'), attempt('v1', 'SANDBOX', 'PENDING')] })} buyer />));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục thanh toán VNPAY \(lần #2\)/ }));
    await waitFor(() => expect(assign).toHaveBeenCalledWith('about:blank#resumed'));
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toContain('/payments/v1/resume');
    expect(calls[0].url).not.toContain('/orders/');
    expect(calls[0].method).toBe('POST');
  });

  it('the chooser itself never shows literal quote marks around its copy', () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ balance: '0', provider_mode: 'SANDBOX' }), { status: 200, headers: { 'Content-Type': 'application/json' } })));
    render(wrap(<PaymentMethodChooser order={upgraded({ payments: [] })} />));
    expect(screen.getByTestId('vnpay-option-note').textContent).toMatch(/^Chuyển sang cổng VNPAY sandbox/);
  });
});
