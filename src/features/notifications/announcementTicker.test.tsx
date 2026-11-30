import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnnouncementTicker } from './AnnouncementTicker';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
const wrap = (node: React.ReactNode) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{node}</QueryClientProvider>;
const line = { id: 'a1', kind: 'AUCTION_EVENT_MOVED', message: 'Quản trị viên đã đổi phiên đấu giá từ thứ Tư 25/11/2026 sang thứ Năm 26/11/2026. Lý do: lễ hội.', created_at: '2026-11-22T01:00:00Z', expires_at: '2026-11-29T01:00:00Z' };

afterEach(() => { vi.unstubAllGlobals(); window.localStorage.clear(); document.body.classList.remove('has-ticker'); });

describe('the running banner at the top of the site', () => {
  it('says which day the auction moved from and to, and lowers the fixed headers while it shows', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json([line])));
    render(wrap(<AnnouncementTicker />));
    const bar = await screen.findByTestId('announcement-ticker');
    expect(bar).toHaveTextContent('từ thứ Tư 25/11/2026 sang thứ Năm 26/11/2026');
    expect(document.body.classList.contains('has-ticker')).toBe(true);
    // the second copy of the running text is for the seamless loop only: a screen reader hears the line once
    expect(bar.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Lý do: lễ hội/, { ignore: '[aria-hidden="true"] *' })).toHaveLength(1);
  });

  it('shows nothing, and leaves the page alone, when there is nothing to announce', async () => {
    const fetchMock = vi.fn(async () => json([]));
    vi.stubGlobal('fetch', fetchMock);
    render(wrap(<AnnouncementTicker />));
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(screen.queryByTestId('announcement-ticker')).toBeNull();
    expect(document.body.classList.contains('has-ticker')).toBe(false);
  });

  it('can be closed, stays closed on this device, and the page goes back to normal', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json([line])));
    const { unmount } = render(wrap(<AnnouncementTicker />));
    fireEvent.click(await screen.findByRole('button', { name: 'Đóng thông báo' }));
    expect(screen.queryByTestId('announcement-ticker')).toBeNull();
    expect(document.body.classList.contains('has-ticker')).toBe(false);
    unmount();
    render(wrap(<AnnouncementTicker />));
    await waitFor(() => expect(window.localStorage.getItem('nexus-dismissed-announcements')).toContain('a1'));
    expect(screen.queryByTestId('announcement-ticker')).toBeNull();
  });
});
