import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AdminCalendarPage } from './pages/AdminCalendarPage';
import { canMoveEvent, eventLabel, eventsByMonth, monthOptions } from './model';
import type { AuctionEvent } from './types';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
const future = (days: number) => new Date(Date.now() + days * 86400000).toISOString();
const event = (over: Partial<AuctionEvent> = {}): AuctionEvent => ({ id: 'e1', slot_key: 'WED-1', kind: 'WEDNESDAY', starts_at: future(10), base_ends_at: future(11), phase: 'UPCOMING', lot_count: 0, running_lots: 0, server_time: future(0), ...over });
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

function mount(list: AuctionEvent[]) {
  const posts: { url: string; body: Record<string, unknown> }[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') { posts.push({ url, body: JSON.parse(String(init.body)) }); return json(url.endsWith('/month') ? { month: '2027-01', created: 8, total: 9, events: list } : list[0]); }
    return json(list);
  }));
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><AdminCalendarPage /></QueryClientProvider>);
  return posts;
}

describe('calendar helpers', () => {
  it('offers this month and the six after it, across the new year', () => {
    const options = monthOptions(new Date('2026-11-16T03:00:00Z'));
    expect(options.map((o) => o.value)).toEqual(['2026-11', '2026-12', '2027-01', '2027-02', '2027-03', '2027-04', '2027-05']);
    expect(options[2]).toMatchObject({ year: 2027, month: 1, label: 'Tháng 1/2027' });
  });

  it('groups the day events by month and leaves hand-made events out', () => {
    const groups = eventsByMonth([event({ id: 'b', starts_at: '2026-12-09T17:00:00Z' }), event({ id: 'a', starts_at: '2026-11-17T17:00:00Z' }), event({ id: 'd', kind: 'DEMO', starts_at: '2026-11-20T01:00:00Z' })]);
    expect(groups.map((g) => [g.label, g.events.map((e) => e.id)])).toEqual([['Tháng 11/2026', ['a']], ['Tháng 12/2026', ['b']]]);
  });

  it('names a moved event by the day it now falls on, an unmoved one by its kind', () => {
    expect(eventLabel(event({ kind: 'WEDNESDAY' }))).toBe('Phiên thứ Tư');
    expect(eventLabel(event({ kind: 'WEDNESDAY', starts_at: '2026-12-09T17:00:00Z', moved_from: '2026-12-01T17:00:00Z' }))).toBe('Phiên thứ Năm');
  });

  it('moves only events that have not started and were not made by hand', () => {
    expect(canMoveEvent({ kind: 'FRIDAY', phase: 'UPCOMING' })).toBe(true);
    expect(canMoveEvent({ kind: 'FRIDAY', phase: 'RUNNING' })).toBe(false);
    expect(canMoveEvent({ kind: 'DEMO', phase: 'UPCOMING' })).toBe(false);
  });
});

describe('Admin calendar page', () => {
  it('opens a month and tells the admin how many events were created', async () => {
    const posts = mount([event()]);
    fireEvent.click(screen.getByRole('button', { name: 'Mở lịch tháng' }));
    await waitFor(() => expect(posts).toHaveLength(1));
    expect(posts[0].url).toContain('/operations/auction-events/month');
    expect(Number(posts[0].body.month)).toBeGreaterThanOrEqual(1);
    await waitFor(() => expect(screen.getByText(/Đã mở 8 phiên/)).toBeInTheDocument());
  });

  it('moves an event with the new day and the reason', async () => {
    const posts = mount([event({ lot_count: 2 })]);
    await waitFor(() => expect(screen.getByTestId('calendar')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Dời ngày phiên/ }));
    const date = document.querySelector('input[name=date]') as HTMLInputElement;
    fireEvent.change(date, { target: { value: date.max } });
    fireEvent.change(document.querySelector('input[name=reason]')!, { target: { value: 'Sàn nghỉ lễ ngày này' } });
    fireEvent.submit(screen.getByTestId('move-form'));
    await waitFor(() => expect(posts).toHaveLength(1));
    expect(posts[0].url).toContain('/operations/auction-events/e1/move');
    expect(posts[0].body).toEqual({ date: date.max, reason: 'Sàn nghỉ lễ ngày này' });
  });

  it('shows no move button for an event that is running and tells where a moved one came from', async () => {
    mount([event({ id: 'r', phase: 'RUNNING' }), event({ id: 'm', slot_key: 'WED-2', moved_from: future(3) })]);
    await waitFor(() => expect(screen.getByTestId('calendar')).toBeInTheDocument());
    expect(screen.getAllByRole('button', { name: /Dời ngày phiên/ })).toHaveLength(1);
    expect(screen.getByText(/Đã dời từ/)).toBeInTheDocument();
  });
});
