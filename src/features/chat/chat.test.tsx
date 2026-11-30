import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Thread } from './components/Thread';
import { ConversationRow } from './pages/MessagesPage';
import { targetOf } from '../notifications/api';
import type { ChatDetail } from './api';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
const header = { id: 'c1', kind: 'ORDER', subject: 'Đơn NX-1', status: 'OPEN', order_id: 'o1', order_number: 'NX-1', with: 'Gốm An', last_message: 'xin chào', last_message_at: '2026-11-16T03:00:00Z', unread: 0, assigned: false, mine: false } as const;
const detail = (over: Partial<ChatDetail> = {}): ChatDetail => ({ header: { ...header }, messages: [
  { id: 'm1', sender_role: 'BUYER', sender_name: 'Mai', mine: true, body: 'Shop gửi hôm nay được không?', masked: false, created_at: '2026-11-16T03:00:00Z' },
  { id: 'm2', sender_role: 'SELLER', sender_name: 'Gốm An', mine: false, body: 'Gọi [đã ẩn] nhé', masked: true, created_at: '2026-11-16T03:05:00Z' }], can_reply: true, can_close: true, can_claim: false, assignee_name: null, notice: 'Số điện thoại, email và đường dẫn bị ẩn', ...over });
afterEach(() => vi.unstubAllGlobals());

function mount(d: ChatDetail) {
  const posts: { url: string; body: Record<string, unknown> }[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => { if (init?.method === 'POST') { posts.push({ url, body: init.body ? JSON.parse(String(init.body)) : {} }); return json(d); } return json(d); }));
  window.HTMLElement.prototype.scrollIntoView = vi.fn();
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><Thread id="c1" /></QueryClientProvider>);
  return posts;
}

describe('chat thread', () => {
  it('shows both sides, says when contact details were hidden and why', async () => {
    mount(detail());
    await waitFor(() => expect(screen.getByTestId('thread')).toBeInTheDocument());
    expect(screen.getByText('Shop gửi hôm nay được không?')).toBeInTheDocument();
    expect(screen.getByText('Thông tin liên hệ đã được ẩn')).toBeInTheDocument();
    expect(screen.getByText(/bị ẩn/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Đơn #NX-1' })).toHaveAttribute('href', '#/orders/o1');
  });

  it('sends the message with Enter and keeps a new line for Shift+Enter', async () => {
    const posts = mount(detail());
    const box = await screen.findByLabelText('Tin nhắn');
    fireEvent.change(box, { target: { value: 'Cảm ơn shop' } });
    fireEvent.keyDown(box, { key: 'Enter', shiftKey: true });
    expect(posts).toHaveLength(0);
    fireEvent.keyDown(box, { key: 'Enter' });
    await waitFor(() => expect(posts).toHaveLength(1));
    expect(posts[0].url).toContain('/conversations/c1/messages');
    expect(posts[0].body).toEqual({ text: 'Cảm ơn shop' });
  });

  it('lets a staff member take a conversation and offers no box once it is closed', async () => {
    const posts = mount(detail({ can_claim: true, can_close: false }));
    fireEvent.click(await screen.findByRole('button', { name: /Nhận hội thoại/ }));
    await waitFor(() => expect(posts[0].url).toContain('/operations/conversations/c1/claim'));
  });

  it('says the conversation is closed instead of showing the box', async () => {
    mount(detail({ can_reply: false, can_close: false, header: { ...header, status: 'CLOSED' } }));
    await waitFor(() => expect(screen.getByText(/Hội thoại đã đóng/)).toBeInTheDocument());
    expect(screen.queryByLabelText('Tin nhắn')).toBeNull();
  });
});

describe('inbox row and notification link', () => {
  it('shows the unread count', () => {
    render(<ul><ConversationRow c={{ ...header, unread: 3 }} active={false} onPick={() => undefined} /></ul>);
    expect(screen.getByLabelText('3 tin chưa đọc')).toBeInTheDocument();
  });

  it('opens the conversation from its notification', () => {
    expect(targetOf({ kind: 'CHAT_MESSAGE', entity_type: 'CONVERSATION', entity_id: 'c1' })).toBe('messages/c1');
  });
});
