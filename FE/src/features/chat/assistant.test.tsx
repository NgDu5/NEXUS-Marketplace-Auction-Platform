import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SupportAssistant } from './components/SupportAssistant';
import { answerHelp } from './help';

const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });

function mount(gemini = false) {
  vi.stubGlobal('scrollTo', vi.fn());
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(['assistant-availability', 'buyer-id'], { geminiEnabled: gemini });
  render(<QueryClientProvider client={client}>
    <SupportAssistant buyer="buyer-id" />
  </QueryClientProvider>);
}

function ask(question: string) {
  fireEvent.change(screen.getByLabelText('Bạn cần hỗ trợ điều gì?'), { target: { value: question } });
  fireEvent.click(screen.getByRole('button', { name: 'Tìm câu trả lời' }));
}

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '#/messages/assistant');
});

describe('trợ lý hỗ trợ', () => {
  it('matches Vietnamese with and without accents, and clarifies conflicting or unfamiliar topics', () => {
    expect(answerHelp('Đấu giá thế nào?')).toMatchObject({ kind: 'answer', topic: { id: 'auction' } });
    expect(answerHelp('Dau gia the nao?')).toMatchObject({ kind: 'answer', topic: { id: 'auction' } });
    expect(answerHelp('Đơn hàng của tôi ở đâu?')).toEqual({ kind: 'order' });
    expect(answerHelp('Giảm giá và hoàn tiền')).toMatchObject({ kind: 'clarify', topics: [{ id: 'complaint' }, { id: 'coupons' }] });
    expect(answerHelp('Cho tôi xem thời tiết')).toMatchObject({ kind: 'clarify' });
    expect(answerHelp('Vì sao vợ tôi thích màu hồng?')).toMatchObject({ kind: 'clarify' });
    expect(answerHelp('Tra cứu đơn đã thanh toán bằng Ví Nexus')).toEqual({ kind: 'order' });
  });

  it('links to the Nexus article for a grounded answer', () => {
    mount();
    ask('Hoan tien khi hang vo');
    expect(screen.getByRole('status')).toHaveTextContent(/đính kèm tối đa 5 ảnh/);
    expect(screen.getByRole('link', { name: 'Đọc hướng dẫn' })).toHaveAttribute('href', '#/messages/assistant?topic=complaint');
  });

  it('displays passages selected by Gemini with a local source link', async () => {
    const provider = vi.fn(async () => json({ kind: 'GEMINI', citations: [
      { id: 'payment:1', topicId: 'payment', title: 'Thanh toán và ví', excerpt: 'Nexus hỗ trợ VNPAY và thanh toán bằng số dư ví cho các đơn đủ điều kiện.' },
    ] }));
    vi.stubGlobal('fetch', provider);
    mount(true);
    ask('Hướng dẫn thanh toán');
    expect(await screen.findByRole('link', { name: 'Thanh toán và ví' })).toHaveAttribute('href', '#/messages/assistant?topic=payment');
    expect(screen.getByRole('status')).toHaveTextContent(/Nexus hỗ trợ VNPAY/);
    expect(provider).toHaveBeenCalledWith('/api/v1/conversations/assistant/answer', expect.objectContaining({ method: 'POST' }));
  });

  it('keeps the FAQ and support action available when Gemini is unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('Offline'); }));
    mount(true);
    ask('Hoan tien khi hang vo');
    expect(await screen.findByRole('link', { name: 'Đọc hướng dẫn' })).toHaveAttribute('href', '#/messages/assistant?topic=complaint');
    expect(screen.getByRole('button', { name: 'Gặp nhân viên' })).toBeInTheDocument();
  });

  it('shows the FAQ immediately while the provider checks for matching excerpts', async () => {
    let finish!: (response: Response) => void;
    const provider = new Promise<Response>((resolve) => { finish = resolve; });
    vi.stubGlobal('fetch', vi.fn(() => provider));
    mount(true);
    ask('Tôi dùng mã giảm giá ở đâu?');
    expect(screen.getByRole('link', { name: 'Đọc hướng dẫn' })).toHaveAttribute('href', '#/messages/assistant?topic=coupons');
    expect(await screen.findByText('Đang tìm trong hướng dẫn Nexus…')).toBeVisible();
    await act(async () => finish(json({ kind: 'FAQ', citations: [] })));
    await waitFor(() => expect(screen.queryByText('Đang tìm trong hướng dẫn Nexus…')).not.toBeInTheDocument());
    expect(screen.getByRole('link', { name: 'Đọc hướng dẫn' })).toBeVisible();
  });

  it('uses the pasted order code in the buyer lookup without asking Gemini', async () => {
    const lookup = vi.fn(async () => json([{ id: 'own-order', order_number: 'NX-ABCDEF12-345', status: 'IN_DELIVERY', delivery_status: 'IN_TRANSIT' }]));
    vi.stubGlobal('fetch', lookup);
    mount(true);
    ask('Tra cứu đơn nx-abcdef12-345 đã thanh toán qua VNPAY');
    expect(screen.getByLabelText('Tìm theo mã đơn')).toHaveValue('NX-ABCDEF12-345');
    expect(await screen.findByRole('link', { name: 'Xem chi tiết đơn' })).toHaveAttribute('href', '#/orders/own-order');
    expect(lookup).toHaveBeenCalledTimes(1);
    expect(lookup).toHaveBeenCalledWith('/api/v1/conversations/assistant/orders?q=NX-ABCDEF12-345', expect.anything());
  });

  it('opens an article from its own address and links to a next step', () => {
    window.history.replaceState(null, '', '#/messages/assistant?topic=auction');
    mount();
    expect(screen.getByRole('heading', { name: 'Đấu giá và thanh toán phiên thắng' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Xem các phiên đấu giá' })).toHaveAttribute('href', '#/auctions');
  });

  it('lets a buyer select their order, review the message and send only when confirmed', async () => {
    const calls: { url: string; body: unknown }[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      if (init?.method === 'POST') {
        calls.push({ url, body: JSON.parse(String(init.body)) });
        return json({ header: { id: 'support-thread' } });
      }
      return json([{ id: 'own-order', order_number: 'NX-123', status: 'IN_DELIVERY', delivery_status: 'IN_TRANSIT' }]);
    }));
    mount(true);
    ask('Đơn hàng của tôi ở đâu?');
    await screen.findByRole('option', { name: 'NX-123 · Đang giao' });
    fireEvent.change(screen.getByLabelText('Chọn đơn để xem trạng thái'), { target: { value: 'own-order' } });
    expect(screen.getByText('Đang vận chuyển')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Xem chi tiết đơn' })).toHaveAttribute('href', '#/orders/own-order');
    fireEvent.click(screen.getByRole('button', { name: 'Hỏi nhân viên về đơn này' }));
    const compose = screen.getByLabelText('Nội dung gửi cho nhân viên');
    expect(compose).toHaveValue('Đơn hàng của tôi ở đâu?');
    expect(calls).toHaveLength(0);
    fireEvent.change(compose, { target: { value: 'Nhờ kiểm tra trạng thái giao hàng.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gửi cho nhân viên' }));
    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0]).toEqual({ url: '/api/v1/conversations', body: {
      kind: 'SUPPORT', orderId: 'own-order', subject: 'Cần hỗ trợ đơn NX-123', text: 'Nhờ kiểm tra trạng thái giao hàng.',
      startKey: expect.any(String),
    } });
    await waitFor(() => expect(window.location.hash).toBe('#/messages/support-thread'));
  });

  it('resends the same request key when the network outcome is unknown', async () => {
    const keys: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) => {
      keys.push(JSON.parse(String(init?.body)).startKey);
      if (keys.length === 1) throw new Error('Offline');
      return json({ header: { id: 'support-thread' } });
    }));
    mount();
    ask('Tôi cần hỗ trợ thanh toán');
    fireEvent.click(screen.getByRole('button', { name: 'Gặp nhân viên' }));
    fireEvent.click(screen.getByRole('button', { name: 'Gửi cho nhân viên' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Thử gửi lại' }));
    await waitFor(() => expect(keys).toHaveLength(2));
    expect(keys[0]).toBe(keys[1]);
  });
});
