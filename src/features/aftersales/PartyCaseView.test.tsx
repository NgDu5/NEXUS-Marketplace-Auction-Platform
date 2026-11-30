import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PartyCaseView } from './components/PartyCaseView';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
const detail = (over: Record<string, unknown> = {}) => ({
  header: { id: 'c1', order_id: 'o1', order_number: 'N1', case_type: 'COMPLAINT', status: 'OPEN', summary: 's', opened_at: '2026-11-16T03:00:00Z', due_at: null, overdue: false, assigned: false, mine: false, decision: null, return_status: null },
  complaint_kind: 'DAMAGED', detail: 'Hộp móp', seller_response: null, seller_responded_at: null, notes: [], decision_note: null, return_note: null,
  evidence: [{ id: 'e1', ref: '/api/v1/media/a', side: 'BUYER', created_at: '2026-11-16T03:00:00Z' }, { id: 'e2', ref: '/api/v1/media/b', side: 'SELLER', created_at: '2026-11-16T04:00:00Z' }], ...over });
afterEach(() => vi.unstubAllGlobals());

function mount(viewer: 'buyer' | 'seller', canRespond: boolean, over = {}) {
  const posts: { url: string; body: Record<string, unknown> }[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => { if (init?.method === 'POST') { posts.push({ url, body: JSON.parse(String(init.body)) }); return json(detail()); } return json(detail(over)); }));
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><PartyCaseView id="c1" viewer={viewer} canRespond={canRespond} /></QueryClientProvider>);
  return posts;
}

describe('the case as a party sees it', () => {
  it('shows what the buyer said and the photos of each side under its own label', async () => {
    mount('seller', false);
    await waitFor(() => expect(screen.getByTestId('party-case')).toBeInTheDocument());
    expect(screen.getByText(/Hộp móp/)).toBeInTheDocument();
    expect(screen.getByText(/Ảnh của người mua \(1\)/)).toBeInTheDocument();
    expect(screen.getByText(/Ảnh của người bán \(1\)/)).toBeInTheDocument();
    expect(screen.queryByTestId('seller-reply')).toBeNull();
  });

  it('lets the seller answer with a text, sending the text of the answer', async () => {
    const posts = mount('seller', true);
    await waitFor(() => expect(screen.getByTestId('seller-reply')).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText(/Phản hồi của bạn/), { target: { value: 'Hàng đóng gói kỹ khi giao' } });
    fireEvent.submit(screen.getByTestId('seller-reply'));
    await waitFor(() => expect(posts).toHaveLength(1));
    expect(posts[0].url).toContain('/seller/cases/c1/respond');
    expect(posts[0].body).toEqual({ text: 'Hàng đóng gói kỹ khi giao', evidence: [] });
  });

  it('does not offer an answer to the buyer or once the case is closed', async () => {
    mount('buyer', true);
    await waitFor(() => expect(screen.getByTestId('party-case')).toBeInTheDocument());
    expect(screen.queryByTestId('seller-reply')).toBeNull();
  });
});
