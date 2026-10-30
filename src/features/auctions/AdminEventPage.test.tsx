import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AdminEventPage } from './pages/AdminEventPage';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
const event = (over: Record<string, unknown> = {}) => ({ id: 'e1', slot_key: 'DEMO-1', kind: 'DEMO', starts_at: '2026-10-30T05:00:00Z', base_ends_at: '2026-10-30T05:10:00Z', phase: 'UPCOMING', lot_count: 0, running_lots: 0, ...over });
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

function mount(list: unknown[] = []) {
  const posts: { url: string; body: { durationMinutes: number; startsInSeconds: number } }[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') { posts.push({ url, body: JSON.parse(String(init.body)) }); return json(event()); }
    return json(list);
  }));
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><AdminEventPage /></QueryClientProvider>);
  return posts;
}
const set = (name: string, value: string) => fireEvent.change(document.querySelector(`input[name=${name}]`)!, { target: { value } });
const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Mở phiên' }));

describe('Admin opens a shared auction event', () => {
  it('never says demo and defaults to five minutes starting now', () => {
    mount();
    expect(document.body.textContent).not.toMatch(/demo/i);
    expect(screen.getByTestId('event-preview')).toHaveTextContent('(5 phút)');
    expect((document.querySelector('input[name=duration]') as HTMLInputElement).value).toBe('5');
  });

  it('sends any whole number of minutes the Admin types, not just 5 or 10', async () => {
    const posts = mount();
    set('duration', '90');
    expect(screen.getByTestId('event-preview')).toHaveTextContent('(1 giờ 30 phút)');
    set('wait', '45');
    submit();
    await waitFor(() => expect(posts).toHaveLength(1));
    expect(posts[0].url).toContain('/operations/auction-events/demo');
    expect(posts[0].body.durationMinutes).toBe(90);
    expect(Math.abs(posts[0].body.startsInSeconds - 45 * 60)).toBeLessThanOrEqual(2);
    await waitFor(() => expect(screen.getByText('Đã mở phiên')).toBeInTheDocument());
  });

  it('uses a duration preset and a start preset', async () => {
    const posts = mount();
    fireEvent.click(screen.getByRole('button', { name: '2 giờ' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sau 5 phút' }));
    submit();
    await waitFor(() => expect(posts).toHaveLength(1));
    expect(posts[0].body.durationMinutes).toBe(120);
    expect(Math.abs(posts[0].body.startsInSeconds - 300)).toBeLessThanOrEqual(2);
  });

  it('starts at a chosen date and time', async () => {
    const posts = mount();
    fireEvent.click(screen.getByLabelText('Vào một giờ cụ thể'));
    const target = new Date(Date.now() + 3 * 3600 * 1000);
    const pad = (n: number) => String(n).padStart(2, '0');
    set('at', `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(target.getDate())}T${pad(target.getHours())}:${pad(target.getMinutes())}`);
    submit();
    await waitFor(() => expect(posts).toHaveLength(1));
    expect(Math.abs(posts[0].body.startsInSeconds - 3 * 3600)).toBeLessThanOrEqual(90);
  });

  it('refuses lengths and starts outside the allowed range and keeps the button disabled', () => {
    mount();
    for (const bad of ['0', '10081', '1.5', '']) {
      set('duration', bad);
      expect(screen.getByRole('button', { name: 'Mở phiên' })).toBeDisabled();
    }
    set('duration', '5');
    for (const bad of ['-1', '43201', '']) {
      set('wait', bad);
      expect(screen.getByRole('button', { name: 'Mở phiên' })).toBeDisabled();
    }
    set('wait', '0');
    expect(screen.getByRole('button', { name: 'Mở phiên' })).toBeEnabled();
  });

  it('lists only the custom events, newest first, without the word demo', async () => {
    mount([event({ id: 'a', kind: 'FRIDAY', slot_key: 'FRI-1' }), event({ id: 'b', starts_at: '2026-10-30T04:00:00Z', base_ends_at: '2026-10-30T04:05:00Z', lot_count: 2, phase: 'RUNNING' }), event({ id: 'c', starts_at: '2026-10-30T06:00:00Z', base_ends_at: '2026-10-30T06:10:00Z' })]);
    await waitFor(() => expect(screen.getByTestId('event-list')).toBeInTheDocument());
    const items = screen.getByTestId('event-list').querySelectorAll('li');
    expect(items).toHaveLength(2);
    expect(items[1]).toHaveTextContent('2 sản phẩm');
    expect(items[1]).toHaveTextContent('Đang diễn ra');
    expect(items[0]).toHaveTextContent('Phiên tùy chỉnh');
  });
});
