import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BuyerCasesPage } from './pages/BuyerCasesPage';
import { StaffCasesPage } from './pages/StaffCasesPage';
import { OrderCasesPanel } from './components/OrderCasesPanel';
import { nextStep } from './caseHelpers';
import type { OrderDetail } from '../orders/types';

vi.mock('../identity/hooks/useSession', () => ({ useSession: () => ({ can: () => true, me: { id: 'u1' } }) }));
vi.mock('../../shared/lib/router', () => ({ useRoute: () => ({ path: 'operations/cases', query: new URLSearchParams(), parts: ['operations', 'cases'] }) }));

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
const wrap = (node: React.ReactNode) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{node}</QueryClientProvider>;
afterEach(() => vi.unstubAllGlobals());

const summary = (over: Record<string, unknown> = {}) => ({ id: 'c1', order_id: 'o1', order_number: 'N1', case_type: 'COMPLAINT', status: 'OPEN', summary: 'Khiếu nại: Hàng hư hỏng', opened_at: '2026-11-20T03:00:00Z', due_at: '2026-11-22T03:00:00Z', overdue: false,
  assigned: false, mine: false, decision: null, return_status: null, ...over });
const order = (id: string, status: string, over: Record<string, unknown> = {}) => ({ id, order_number: 'N-' + id, status, first_title: 'Bình gốm ' + id, ...over });

describe('what happens next, in one sentence for the person reading', () => {
  it('tells each side who has to act', () => {
    const open = { case_type: 'COMPLAINT', status: 'OPEN', return_status: null, assigned: false } as const;
    expect(nextStep(open, 'buyer')).toMatch(/chờ nhân viên nhận hồ sơ/);
    expect(nextStep(open, 'seller')).toMatch(/phản hồi kèm ảnh/);
    expect(nextStep(open, 'staff')).toMatch(/Nhận hồ sơ/);
    expect(nextStep({ ...open, assigned: true }, 'staff')).toMatch(/quyết định/);
    expect(nextStep({ case_type: 'CANCEL_REQUEST', status: 'OPEN', return_status: null, assigned: false }, 'seller')).toMatch(/đồng ý hủy/);
    expect(nextStep({ case_type: 'COMPLAINT', status: 'AWAITING_RETURN', return_status: 'REQUESTED', assigned: true }, 'buyer')).toMatch(/gửi trả hàng/);
    expect(nextStep({ case_type: 'COMPLAINT', status: 'AWAITING_RETURN', return_status: 'SHIPPED_BACK', assigned: true }, 'seller')).toMatch(/Đã nhận hàng trả/);
    expect(nextStep({ case_type: 'SELLER_OVERDUE', status: 'IN_REVIEW', return_status: null, assigned: true }, 'staff')).toMatch(/hủy đơn và hoàn tiền/);
  });
  it('says nothing for a closed case: the result is shown instead', () => {
    expect(nextStep({ case_type: 'COMPLAINT', status: 'RESOLVED', return_status: null, assigned: true }, 'buyer')).toBeNull();
  });
});

describe('the buyer page', () => {
  it('lists the orders a request can be made for, with the right button for each state, and leaves out orders that already have an open case', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      if (String(url).includes('/orders?view=buy')) return json([order('a', 'AWAITING_PAYMENT'), order('b', 'PAID'), order('c', 'DELIVERED'), order('d', 'COMPLETED'), order('e', 'IN_DELIVERY'), order('o1', 'IN_DELIVERY')]);
      return json([summary(), summary({ id: 'c2', order_id: 'z', order_number: 'NZ', status: 'RESOLVED', decision: 'REJECT' })]);
    }));
    render(wrap(<BuyerCasesPage />));
    const box = await screen.findByTestId('eligible-orders');
    await waitFor(() => expect(within(box).getByText('#N-a')).toBeInTheDocument());
    const rowOf = (n: string) => box.querySelector(`[data-order="N-${n}"]`) as HTMLElement;
    expect(within(rowOf('a')).getByRole('link', { name: 'Hủy đơn' })).toHaveAttribute('href', expect.stringContaining('orders/a'));
    expect(within(rowOf('b')).getByRole('link', { name: 'Yêu cầu hủy đơn' })).toBeInTheDocument();
    expect(within(rowOf('c')).getByRole('link', { name: 'Khiếu nại' })).toBeInTheDocument();
    expect(within(rowOf('e')).getByRole('link', { name: 'Khiếu nại' })).toBeInTheDocument();
    expect(rowOf('d')).toBeNull();   // a completed order has nothing to cancel or complain about
    expect(rowOf('o1')).toBeNull();  // its case is open already
  });

  it('splits the cases into open and closed with their counts, and each open case says what is next', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => String(url).includes('/orders?view=buy') ? json([]) : json([summary(), summary({ id: 'c2', order_id: 'z', order_number: 'NZ', status: 'RESOLVED', decision: 'REJECT' })])));
    render(wrap(<BuyerCasesPage />));
    expect(await screen.findByRole('tab', { name: 'Đang xử lý (1)' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Đã đóng (1)' })).toBeInTheDocument();
    const list = await screen.findByTestId('buyer-cases');
    expect(within(list).getByTestId('case-next-step')).toHaveTextContent('Bước tiếp theo');
    expect(list.querySelectorAll('li')).toHaveLength(1);
    fireEvent.click(screen.getByRole('tab', { name: 'Đã đóng (1)' }));
    expect(await within(await screen.findByTestId('buyer-cases')).findByText(/Bác bỏ khiếu nại/)).toBeInTheDocument();
  });
});

describe('a request to cancel a paid order takes photos as evidence, like a complaint', () => {
  const paid = { id: 'o9', status: 'PAID', order_number: 'N9' } as unknown as OrderDetail;

  it('uploads the photo, sends its link with the reason, and the photos are optional', async () => {
    const sent: { url: string; body?: Record<string, unknown>; upload?: boolean }[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      const method = init?.method ?? 'GET';
      if (method === 'POST' && String(url).endsWith('/complaint-evidence')) { sent.push({ url: String(url), upload: true }); return json({ url: '/api/v1/media/photo-1' }); }
      if (method === 'POST') { sent.push({ url: String(url), body: JSON.parse(String(init?.body)) }); return json(summary({ case_type: 'CANCEL_REQUEST' })); }
      return json([]);
    }));
    render(wrap(<OrderCasesPanel o={paid} buyer seller={false} />));
    fireEvent.click(await screen.findByRole('button', { name: /Yêu cầu hủy đơn đã thanh toán/ }));
    const form = await screen.findByTestId('cancel-request-form');
    fireEvent.change(within(form).getByLabelText(/Lý do bạn muốn hủy/), { target: { value: 'Đặt nhầm màu, đây là ảnh đơn đặt' } });
    const file = new File(['x'], 'don-dat.png', { type: 'image/png' });
    fireEvent.change(within(form).getByTestId('cancel-photos'), { target: { files: [file] } });
    expect(await within(form).findByAltText('Ảnh bằng chứng 1')).toBeInTheDocument();
    expect(within(form).getByText(/không bắt buộc/)).toHaveTextContent('1/5');
    fireEvent.click(within(form).getByRole('button', { name: 'Gửi yêu cầu hủy' }));
    await waitFor(() => expect(sent.some((s) => s.url.endsWith('/orders/o9/cancel-request'))).toBe(true));
    expect(sent.find((s) => s.url.endsWith('/orders/o9/cancel-request'))!.body).toEqual({ reason: 'Đặt nhầm màu, đây là ảnh đơn đặt', evidence: ['/api/v1/media/photo-1'] });
  });

  it('sends an empty list when there is no photo', async () => {
    const sent: { url: string; body?: Record<string, unknown> }[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      if ((init?.method ?? 'GET') === 'POST') { sent.push({ url: String(url), body: JSON.parse(String(init?.body)) }); return json(summary({ case_type: 'CANCEL_REQUEST' })); }
      return json([]);
    }));
    render(wrap(<OrderCasesPanel o={paid} buyer seller={false} />));
    fireEvent.click(await screen.findByRole('button', { name: /Yêu cầu hủy đơn đã thanh toán/ }));
    const form = await screen.findByTestId('cancel-request-form');
    fireEvent.change(within(form).getByLabelText(/Lý do bạn muốn hủy/), { target: { value: 'Không còn nhu cầu mua nữa' } });
    fireEvent.click(within(form).getByRole('button', { name: 'Gửi yêu cầu hủy' }));
    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0].body).toEqual({ reason: 'Không còn nhu cầu mua nữa', evidence: [] });
  });
});

describe('the staff page', () => {
  const detail = (over: Record<string, unknown> = {}) => ({
    header: summary({ status: 'IN_REVIEW', assigned: true, mine: true, case_type: 'SELLER_OVERDUE', summary: 'Người bán quá hạn bàn giao đơn N1' }), complaint_kind: null, detail: null, seller_response: null, seller_responded_at: null, assignee_name: 'Tôi', assigned_at: null,
    return_note: null, return_updated_at: null, decision_note: null, decided_at: null, notes: [{ id: 'n1', kind: 'SYSTEM', author_name: 'Hệ thống', body: 'Hồ sơ tự mở', created_at: '2026-11-20T03:00:00Z' }], evidence: [],
    order: { id: 'o1', order_number: 'N1', status: 'PAID', total_amount: '150000', buyer_name: 'Buyer A', seller_name: 'Seller A', paid_at: '2026-11-19T03:00:00Z', delivered_at: null, first_title: 'Bình gốm', return_address: null },
    allowed_decisions: ['CANCEL_AND_REFUND', 'EXTEND_HANDOFF'], ...over });

  it('filters with buttons, counts the cases, and opens a case in two parts: what happened, and what to do with the next step on top', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => String(url).includes('/operations/cases/') ? json(detail()) : json([summary({ status: 'IN_REVIEW', assigned: true, mine: true, case_type: 'SELLER_OVERDUE' })])));
    render(wrap(<StaffCasesPage />));
    expect(await screen.findByRole('button', { name: 'Đang mở' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Đã đóng' })).toHaveAttribute('aria-pressed', 'false');
    expect(await screen.findByText('1 hồ sơ')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Xử lý hồ sơ' }));
    const panel = await screen.findByRole('region', { name: 'Xử lý hồ sơ' });
    expect(within(panel).getByTestId('case-next-step')).toHaveTextContent('Chọn hủy đơn và hoàn tiền');
    expect(within(panel).getByTestId('decision-form')).toBeInTheDocument();
    expect(within(panel).getByRole('button', { name: 'Thêm ghi chú' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Đơn hàng' })).toHaveTextContent('Buyer A');
    expect(screen.getByRole('region', { name: 'Ghi chú và diễn biến' })).toHaveTextContent('Hồ sơ tự mở');
  });

  it('shows a case nobody has taken with the one button to take it', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json([summary()])));
    render(wrap(<StaffCasesPage />));
    expect(await screen.findByRole('button', { name: 'Nhận hồ sơ' })).toBeInTheDocument();
    expect(screen.getByText('Chưa nhận')).toBeInTheDocument();
  });
});

describe('the button at the top of the order page opens the right form', () => {
  it('opens the request to cancel for a paid order, and the complaint for a delivered one, in the block below', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json([])));
    const paid = { id: 'o9', status: 'PAID', order_number: 'N9' } as unknown as OrderDetail;
    const { unmount } = render(wrap(<OrderCasesPanel o={paid} buyer seller={false} />));
    await screen.findByRole('button', { name: /Yêu cầu hủy đơn đã thanh toán/ });
    expect(screen.queryByTestId('cancel-request-form')).toBeNull();
    act(() => { window.dispatchEvent(new Event('nexus:open-case-form')); });
    expect(await screen.findByTestId('cancel-request-form')).toBeInTheDocument();
    unmount();
    const delivered = { id: 'o8', status: 'DELIVERED', order_number: 'N8' } as unknown as OrderDetail;
    render(wrap(<OrderCasesPanel o={delivered} buyer seller={false} />));
    await screen.findByRole('button', { name: 'Khiếu nại đơn hàng' });
    act(() => { window.dispatchEvent(new Event('nexus:open-case-form')); });
    expect(await screen.findByTestId('complaint-form')).toBeInTheDocument();
  });
});
