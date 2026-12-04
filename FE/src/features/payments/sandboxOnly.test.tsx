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
    expect(screen.getAllByText(/Giao dịch cũ/).length).toBeGreaterThan(0);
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
    expect(screen.getAllByTestId('refund-provider').map((n) => n.textContent)).toEqual(['VNPAY', 'VNPAY', 'Ví NEXUS']);
    expect(screen.getByRole('tab', { name: 'VNPAY đang xử lý' })).toBeInTheDocument();
    expect(screen.queryByText(/mô phỏng/i)).toBeNull();
  });

  const refundRow = (over: Partial<RefundRow>): RefundRow => ({ id: 'u1', order_id: 'ou1', order_number: 'NX-U1', amount: '140900', reason_code: 'COMPLAINT', status: 'UNKNOWN', requested_at: '2026-11-19T10:00:00Z', processed_at: null, failure_note: null, requested_by: 'someone', approved_by: 'other', case_id: null, provider_mode: 'SANDBOX', ...over });
  const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });

  it('an UNKNOWN refund can be closed by hand only through a form that asks for written evidence, and "no refund" never offers the portal screen as proof', async () => {
    const calls: { url: string; body: unknown }[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      if (init?.method === 'POST') { calls.push({ url, body: JSON.parse(String(init.body)) }); return json(refundRow({ status: 'SUCCEEDED' })); }
      return json([refundRow({})]);
    }));
    sessionStorage.setItem('nexus.session', 't');
    render(wrap(<RefundsPage />));
    fireEvent.click(await screen.findByRole('tab', { name: 'Chưa rõ kết quả' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Đóng thủ công có bằng chứng' }));
    expect(screen.getByTestId('refund-manual-close')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Cổng merchant VNPAY/ })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Kết quả theo bằng chứng/), { target: { value: 'FAILED' } });
    expect(screen.queryByRole('option', { name: /Cổng merchant VNPAY/ })).toBeNull();
    expect(screen.getByRole('option', { name: /Văn bản của VNPAY/ })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Mã tham chiếu bằng chứng/), { target: { value: ' TICKET-2003 ' } });
    fireEvent.change(screen.getByLabelText(/Ghi chú/), { target: { value: 'Đã xem email hỗ trợ của VNPAY ngày 20/11.' } });
    fireEvent.click(screen.getByRole('button', { name: /Xác nhận đóng thủ công/ }));
    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0].url).toContain('/operations/refunds/u1/manual-close');
    expect(calls[0].body).toEqual({ outcome: 'FAILED', evidenceKind: 'VNPAY_SUPPORT', evidenceRef: 'TICKET-2003', note: 'Đã xem email hỗ trợ của VNPAY ngày 20/11.' });
  });

  it('an order cancelled before delivery is refunded by itself: it is labelled "Tự động", while a refund after delivery has no such label and still waits for an administrator', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json([
      refundRow({ id: 'a1', order_number: 'NX-A1', reason_code: 'ORDER_CANCELLED', status: 'SUCCEEDED', approved_by: null, provider_mode: 'WALLET' }),
      refundRow({ id: 'a2', order_number: 'NX-A2', reason_code: 'COMPLAINT', status: 'REQUESTED', approved_by: null, provider_mode: null }),
      refundRow({ id: 'a3', order_number: 'NX-A3', reason_code: 'SELLER_UNAVAILABLE', status: 'REQUESTED', approved_by: null, provider_mode: null, failure_note: 'Không tự hoàn được: thiếu mã giao dịch. Chờ quản trị viên duyệt.' }),
    ])));
    sessionStorage.setItem('nexus.session', 't');
    render(wrap(<RefundsPage />));
    fireEvent.click(await screen.findByRole('tab', { name: 'Tất cả' }));
    await screen.findAllByTestId('refund-reason');
    expect(screen.getAllByTestId('refund-reason').map((n) => n.textContent)).toEqual(['Hủy đơn trước khi giao', 'Khiếu nại sau giao', 'Người bán không còn bán']);
    expect(screen.getAllByTestId('refund-automatic')).toHaveLength(1);
    expect(screen.getByText(/Quản trị viên chỉ duyệt khoản hoàn sau khi hàng đã giao/)).toBeInTheDocument();
    // the two that wait keep their approve button; the automatic one that was refused keeps its note for the administrator
    expect(screen.getAllByRole('button', { name: /Duyệt hoàn tiền/ })).toHaveLength(2);
    expect(screen.getByText(/Không tự hoàn được: thiếu mã giao dịch/)).toBeInTheDocument();
  });

  it('the person who requested or approved the refund is told up front that they cannot close it, and a closed refund shows who closed it on what evidence', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json([refundRow({ id: 'u2', approved_by: 'staff' }), refundRow({ id: 'u3', status: 'SUCCEEDED', manual_closure: { outcome: 'SUCCEEDED', evidence_kind: 'VNPAY_SUPPORT', evidence_ref: 'TICKET-1001', note: 'Đã xem email hỗ trợ của VNPAY.', closed_by_name: 'Quản trị B', closed_at: '2026-11-20T03:00:00Z' } })])));
    sessionStorage.setItem('nexus.session', 't');
    render(wrap(<RefundsPage />));
    fireEvent.click(await screen.findByRole('tab', { name: 'Tất cả' }));
    expect(await screen.findByTestId('refund-four-eyes')).toBeInTheDocument();
    const closed = screen.getByTestId('refund-manual-closure');
    expect(closed.textContent).toMatch(/VNPAY đã hoàn tiền/);
    expect(closed.textContent).toMatch(/Quản trị B/);
    expect(closed.textContent).toMatch(/TICKET-1001/);
    expect(screen.getAllByRole('button', { name: 'Đóng thủ công có bằng chứng' })).toHaveLength(1);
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

  it('a server without VNPAY does not let a Buyer start an online payment that would stay stuck', async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify({ balance: '0', provider_mode: 'SIMULATED' }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    vi.stubGlobal('fetch', fetch);
    sessionStorage.setItem('nexus.session', 't');
    render(wrap(<PaymentMethodChooser order={upgraded({ payments: [] })} />));
    // the wallet answer is what says there is no gateway
    await waitFor(() => expect(screen.getByTestId('vnpay-option-note').textContent).toMatch(/chưa cài đặt VNPAY/));
    expect(screen.queryByRole('button', { name: /Thanh toán qua VNPAY|VNPAY mới/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Chưa có phương thức thanh toán dùng được' })).toBeDisabled();
  });

  it('the chooser itself never shows literal quote marks around its copy', () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ balance: '0', provider_mode: 'SANDBOX' }), { status: 200, headers: { 'Content-Type': 'application/json' } })));
    render(wrap(<PaymentMethodChooser order={upgraded({ payments: [] })} />));
    expect(screen.getByTestId('vnpay-option-note').textContent).toMatch(/^Chuyển sang cổng VNPAY/);
  });
});
