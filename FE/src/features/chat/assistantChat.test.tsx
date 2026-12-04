import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SupportAssistant } from './components/SupportAssistant';
import type { AgentAction, AgentCard, AgentReply } from './api';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const reply = (over: Partial<AgentReply> = {}): AgentReply => ({ mode: 'AI', text: 'Đơn của bạn đang được chuẩn bị.', cards: [], actions: [], sources: [], needs_staff: false, ...over });
const ORDER_CARD: AgentCard = { kind: 'ORDER', ref: 'NX-0001', title: 'Đơn NX-0001', subtitle: 'Đang chuẩn bị', lines: ['Máy ảnh QA ×1', 'Tổng 150.000 ₫ · đặt lúc 13:14 22/11/2026'], link: 'orders/abc' };
const OFFER: AgentAction = { id: 'act-1', kind: 'CANCEL_REQUEST', title: 'Gửi yêu cầu hủy đơn NX-0001', lines: ['Lý do: đặt nhầm màu'], confirm_label: 'Gửi yêu cầu hủy', expires_at: '2099-01-01T00:00:00Z' };

let client: QueryClient;
const requests: { url: string; body: unknown }[] = [];

function route(handlers: Record<string, (body: unknown) => Response>) {
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    requests.push({ url, body });
    const hit = Object.keys(handlers).find((path) => String(url).includes(path));
    if (!hit) throw new Error('unexpected request ' + url);
    return handlers[hit](body);
  }));
}

function mount() {
  vi.stubGlobal('scrollTo', vi.fn());
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(['assistant-availability', 'buyer-id'], { geminiEnabled: true, agent: true });
  return render(<QueryClientProvider client={client}><SupportAssistant buyer="buyer-id" /></QueryClientProvider>);
}

function ask(text: string) {
  fireEvent.change(screen.getByLabelText('Hỏi trợ lý'), { target: { value: text } });
  fireEvent.click(screen.getByRole('button', { name: /^Gửi$/ }));
}

beforeEach(() => { requests.length = 0; sessionStorage.clear(); });
afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
  window.history.replaceState(null, '', '#/messages/assistant');
});

describe('trợ lý AI trò chuyện', () => {
  it('replaces the question box with a chat, says plainly what is shared and offers starter questions', () => {
    mount();
    expect(screen.getByTestId('assistant-chat')).toBeInTheDocument();
    expect(screen.queryByLabelText('Bạn cần hỗ trợ điều gì?')).toBeNull();
    expect(screen.getByText(/được che trước khi xử lý/)).toHaveTextContent(/Chính sách bảo mật/);
    expect(screen.getByRole('button', { name: 'Ví của tôi còn bao nhiêu?' })).toBeInTheDocument();
  });

  it('sends the question, shows the answer with the cards the server found, and keeps earlier turns for the next question', async () => {
    route({ '/conversations/assistant/chat': (body) => (body as { question: string }).question.includes('mã giảm') ? json(reply({ text: 'Bạn có thể dùng mã NEXUS10.' })) : json(reply({ cards: [ORDER_CARD] })) });
    mount();
    ask('Đơn của tôi đâu?');
    expect(await screen.findByText('Đơn của bạn đang được chuẩn bị.')).toBeInTheDocument();
    const card = screen.getByRole('link', { name: /Đơn NX-0001/ });
    expect(card).toHaveAttribute('href', '#/orders/abc');
    expect(card).toHaveTextContent('Tổng 150.000 ₫');
    expect(requests[0]).toEqual({ url: expect.stringContaining('/conversations/assistant/chat'), body: { question: 'Đơn của tôi đâu?', history: [] } });

    ask('Còn mã giảm giá?');
    expect(await screen.findByText('Bạn có thể dùng mã NEXUS10.')).toBeInTheDocument();
    expect(requests[1].body).toEqual({ question: 'Còn mã giảm giá?', history: [{ role: 'user', text: 'Đơn của tôi đâu?' }, { role: 'assistant', text: 'Đơn của bạn đang được chuẩn bị.' }] });
  });

  it('shows an offer with its own words, does nothing until the button is pressed, then shows what happened and where to look', async () => {
    route({
      '/conversations/assistant/chat': () => json(reply({ text: 'Mình đã chuẩn bị yêu cầu hủy.', actions: [OFFER] })),
      '/conversations/assistant/actions/act-1/confirm': () => json({ id: 'act-1', state: 'EXECUTED', message: 'Đã gửi yêu cầu hủy đơn NX-0001.', link: 'cases' }),
    });
    mount();
    ask('Hủy đơn NX-0001 giúp tôi');
    const offer = await screen.findByTestId('assistant-offer');
    expect(offer).toHaveTextContent('Gửi yêu cầu hủy đơn NX-0001');
    expect(offer).toHaveTextContent('Chưa có gì được thực hiện cho đến khi bạn bấm xác nhận');
    expect(requests.some((r) => r.url.includes('/actions/'))).toBe(false);

    fireEvent.click(within(offer).getByRole('button', { name: 'Gửi yêu cầu hủy' }));
    expect(await within(offer).findByText(/Đã gửi yêu cầu hủy đơn NX-0001/)).toBeInTheDocument();
    expect(within(offer).getByRole('link', { name: 'Xem' })).toHaveAttribute('href', '#/cases');
    expect(within(offer).queryByRole('button', { name: 'Gửi yêu cầu hủy' })).toBeNull();
    expect(requests.filter((r) => r.url.includes('/confirm'))).toHaveLength(1);
  });

  it('lets the user dismiss an offer, and shows the reason when the server refuses it', async () => {
    route({
      '/conversations/assistant/chat': () => json(reply({ actions: [OFFER, { ...OFFER, id: 'act-2', kind: 'ADD_TO_CART', title: 'Thêm 1 × Bình gốm vào giỏ hàng', confirm_label: 'Thêm vào giỏ' }] })),
      '/actions/act-1/dismiss': () => json({ id: 'act-1', state: 'DISMISSED', message: 'Bạn đã bỏ qua đề xuất này.', link: null }),
      '/actions/act-2/confirm': () => json({ code: 'CART_SELLER_MISMATCH', detail: 'Một giỏ chỉ gồm hàng của một người bán.' }, 409),
    });
    mount();
    ask('Làm giúp tôi hai việc');
    const offers = await screen.findAllByTestId('assistant-offer');
    fireEvent.click(within(offers[0]).getByRole('button', { name: 'Bỏ qua' }));
    expect(await within(offers[0]).findByText('Đã bỏ qua đề xuất này.')).toBeInTheDocument();
    fireEvent.click(within(offers[1]).getByRole('button', { name: 'Thêm vào giỏ' }));
    expect(await within(offers[1]).findByRole('alert')).toHaveTextContent('Một giỏ chỉ gồm hàng của một người bán.');
  });

  it('quotes the guidance the answer rests on and offers a handoff when the assistant says a person is needed', async () => {
    route({ '/conversations/assistant/chat': () => json(reply({ text: 'Việc này cần nhân viên xem.', needs_staff: true, sources: [{ id: 'refund-who-approves:0', topicId: 'refund-who-approves', title: 'Hoàn tiền: ai duyệt và bao lâu', excerpt: 'Hủy đơn trước khi giao thì tiền được hoàn tự động.' }] })) });
    mount();
    ask('Tiền hoàn của tôi đâu');
    const answer = (await screen.findByText('Việc này cần nhân viên xem.')).closest('div') as HTMLElement;
    expect(within(answer).getByText(/Theo hướng dẫn Nexus \(1\)/)).toBeInTheDocument();
    expect(answer).toHaveTextContent('Hủy đơn trước khi giao thì tiền được hoàn tự động.');
    fireEvent.click(within(answer).getByRole('button', { name: 'Nhắn cho nhân viên' }));
    expect(await screen.findByRole('heading', { name: 'Gửi yêu cầu hỗ trợ' })).toBeInTheDocument();
    expect(screen.getByLabelText('Nội dung gửi cho nhân viên')).toHaveValue('Tiền hoàn của tôi đâu');
  });

  it('falls back to the fixed help when the AI is off, out of questions, or cannot be reached, and never shows an empty answer', async () => {
    let mode: AgentReply['mode'] | 'down' = 'UNAVAILABLE';
    route({ '/conversations/assistant/chat': () => mode === 'down' ? json({ code: 'X', detail: 'lỗi' }, 500) : json(reply({ mode: mode as AgentReply['mode'], text: '' })) });
    mount();
    ask('Hoan tien khi hang vo');
    expect(await screen.findByText(/Trợ lý đang tạm nghỉ\. Đây là hướng dẫn có sẵn/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Đọc hướng dẫn' })).toHaveAttribute('href', '#/messages/assistant?topic=complaint');
    mode = 'LIMIT';
    ask('Hoan tien khi hang vo');
    expect(await screen.findByText(/Hôm nay bạn đã dùng hết lượt hỏi trợ lý/)).toBeInTheDocument();
    mode = 'down';
    ask('Dau gia the nao');
    expect(await screen.findByText(/Chưa kết nối được trợ lý/)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Nhắn cho nhân viên' }).length).toBeGreaterThanOrEqual(3);
  });

  it('shows an offer again if the page was left while its confirmation was still running, so a second press can be answered with the same result', () => {
    sessionStorage.setItem('nexus.assistant.chat.buyer-id', JSON.stringify({
      lines: [{ id: 'l1', role: 'assistant', text: 'Mình đã chuẩn bị yêu cầu hủy.', cards: [], actions: [OFFER], sources: [], needsStaff: false }],
      offers: { 'act-1': { status: 'running' } },
    }));
    mount();
    const offer = screen.getByTestId('assistant-offer');
    expect(within(offer).getByRole('button', { name: 'Gửi yêu cầu hủy' })).toBeEnabled();
    expect(within(offer).queryByText('Đang gửi…')).toBeNull();
  });

  it('keeps the conversation while the page is open and starts a new one on request', async () => {
    route({ '/conversations/assistant/chat': () => json(reply({ cards: [ORDER_CARD] })) });
    const first = mount();
    ask('Đơn của tôi đâu?');
    await screen.findByText('Đơn của bạn đang được chuẩn bị.');
    first.unmount();

    mount();
    expect(screen.getByText('Đơn của bạn đang được chuẩn bị.')).toBeInTheDocument();
    expect(screen.getByText('Đơn của tôi đâu?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cuộc trò chuyện mới' }));
    await waitFor(() => expect(screen.queryByText('Đơn của bạn đang được chuẩn bị.')).toBeNull());
    expect(screen.getByRole('button', { name: 'Khi nào có phiên đấu giá?' })).toBeInTheDocument();
  });
});
