import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AdminDemoEventPage } from './pages/AdminDemoEventPage';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
const event = (over: Record<string, unknown> = {}) => ({ id: 'e1', slot_key: 'DEMO-1', kind: 'DEMO', starts_at: '2026-10-30T05:00:00Z', base_ends_at: '2026-10-30T05:10:00Z', phase: 'UPCOMING', lot_count: 0, running_lots: 0, ...over });
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

function mount(list: unknown[] = []) {
  const posts: { url: string; body: unknown }[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') { posts.push({ url, body: JSON.parse(String(init.body)) }); return json(event()); }
    return json(list);
  }));
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><AdminDemoEventPage /></QueryClientProvider>);
  return posts;
}

describe('Admin demo auction event', () => {
  it('sends the chosen duration and start delay and shows the preview and the created event', async () => {
    const posts = mount();
    expect(screen.getByTestId('demo-preview')).toHaveTextContent('(5 phút)');
    fireEvent.click(screen.getByLabelText('10 phút'));
    fireEvent.click(screen.getByRole('button', { name: 'Sau 2 phút' }));
    expect(screen.getByTestId('demo-preview')).toHaveTextContent('(10 phút)');
    fireEvent.click(screen.getByRole('button', { name: 'Tạo phiên demo' }));
    await waitFor(() => expect(posts).toHaveLength(1));
    expect(posts[0].url).toContain('/operations/auction-events/demo');
    expect(posts[0].body).toEqual({ durationMinutes: 10, startsInSeconds: 120 });
    await waitFor(() => expect(screen.getByText('Đã tạo phiên demo')).toBeInTheDocument());
  });

  it('starts now by default and accepts a typed number of minutes', async () => {
    const posts = mount();
    fireEvent.change(document.querySelector('input[name=wait]')!, { target: { value: '15' } });
    fireEvent.click(screen.getByRole('button', { name: 'Tạo phiên demo' }));
    await waitFor(() => expect(posts).toHaveLength(1));
    expect(posts[0].body).toEqual({ durationMinutes: 5, startsInSeconds: 900 });
  });

  it('refuses a wait outside 0–60 minutes and keeps the button disabled', () => {
    mount();
    for (const bad of ['61', '-1', '1.5', '']) {
      fireEvent.change(document.querySelector('input[name=wait]')!, { target: { value: bad } });
      expect(screen.getByRole('button', { name: 'Tạo phiên demo' })).toBeDisabled();
      expect(screen.getByRole('alert')).toHaveTextContent('từ 0 đến 60');
    }
  });

  it('lists only the demo events, newest first', async () => {
    mount([event({ id: 'a', kind: 'FRIDAY', slot_key: 'FRI-1' }), event({ id: 'b', starts_at: '2026-10-30T04:00:00Z', base_ends_at: '2026-10-30T04:05:00Z', lot_count: 2, phase: 'RUNNING' }), event({ id: 'c', starts_at: '2026-10-30T06:00:00Z', base_ends_at: '2026-10-30T06:10:00Z' })]);
    await waitFor(() => expect(screen.getByTestId('demo-events')).toBeInTheDocument());
    const items = screen.getByTestId('demo-events').querySelectorAll('li');
    expect(items).toHaveLength(2);
    expect(items[1]).toHaveTextContent('2 sản phẩm');
    expect(items[1]).toHaveTextContent('Đang diễn ra');
  });
});
