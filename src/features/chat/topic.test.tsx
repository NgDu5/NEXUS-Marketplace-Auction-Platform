import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StaffConversationsPage } from './pages/MessagesPage';

vi.mock('../identity/hooks/useSession', () => ({ useSession: () => ({ can: () => true, me: { id: 'staff' }, workspace: 'operations' }) }));

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
const row = (id: string, subject: string, topic: string | null) => ({ id, kind: 'SUPPORT', subject, status: 'OPEN', order_id: null, order_number: null, with: 'Buyer A', last_message: 'xin chào', last_message_at: '2026-11-22T01:00:00Z', unread: 0, assigned: false, mine: false, topic });
afterEach(() => vi.unstubAllGlobals());

describe('the support inbox of staff', () => {
  it('shows the topic of each conversation and filters by it', async () => {
    const urls: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string) => { urls.push(String(url)); return json(String(url).includes('topic=PAYMENT') ? [row('c1', 'Bị trừ tiền hai lần', 'PAYMENT')] : [row('c1', 'Bị trừ tiền hai lần', 'PAYMENT'), row('c2', 'Hỏi về phiên', 'AUCTION'), row('c3', 'Chào', null)]); }));
    render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><StaffConversationsPage /></QueryClientProvider>);
    await waitFor(() => expect(screen.getAllByTestId('conversation-topic')).toHaveLength(2));
    expect(screen.getAllByTestId('conversation-topic').map((n) => n.textContent)).toEqual(['Thanh toán và ví', 'Đấu giá']);
    fireEvent.change(screen.getByLabelText('Chủ đề'), { target: { value: 'PAYMENT' } });
    await waitFor(() => expect(urls.some((u) => u.includes('topic=PAYMENT'))).toBe(true));
    await waitFor(() => expect(screen.getAllByTestId('conversation-topic')).toHaveLength(1));
    expect(screen.queryByText('Hỏi về phiên')).toBeNull();
  });
});
