import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Auction } from '../../../auctions/types';
import { topLiveAuctions } from '../../../auctions/model';
import { HomeHero } from './HomeHero';
import { CuratedShelf } from './CuratedShelf';
import { MechanicalCountdown } from '../../../../shared/ui/MechanicalCountdown';

const lot = (overrides: Partial<Auction> = {}): Auction => ({
  id: 'a1',
  product_id: 'p1',
  status: 'ACTIVE',
  starting_price: '1000000',
  bid_increment: '100000',
  starts_at: '2026-11-25T00:00:00Z',
  ends_at: '2026-11-28T12:00:00Z',
  highest_bid_id: 'b1',
  winning_bid_id: null,
  product_title_snapshot: 'Bình Gốm Chu Đậu Thế Kỷ XV',
  image_ref_snapshot: '/assets/stitch/bowl.webp',
  shipping_fee_snapshot: '30000',
  settled_at: null,
  winner_payment_due_at: null,
  seller_id: 's1',
  seller_name: 'Nhà Sưu Tập An',
  highest_amount: '2500000',
  bid_count: '5',
  bidder_count: '3',
  sku_snapshot: 'CER-001',
  condition_snapshot: 'USED',
  product_description_snapshot: 'Hiện vật gốm cổ nguyên bản.',
  created_at: '2026-11-24T00:00:00Z',
  event_id: 'e1',
  buy_now_price: null,
  reserve_price: null,
  reserve_status: 'NONE',
  buy_now_available: false,
  bought_now: false,
  auto_relist_remaining: 0,
  relist_count: 0,
  relist_of: null,
  ...overrides,
});

const wrap = (node: React.ReactNode) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{node}</QueryClientProvider>);
};

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('Landing Page Hero & Top 3 Carousel', () => {
  it('selects at most 3 ACTIVE lots sorted by bid_count descending', () => {
    const input = [
      lot({ id: 'sched', status: 'SCHEDULED', bid_count: '99' }),
      lot({ id: 'low', status: 'ACTIVE', bid_count: '2' }),
      lot({ id: 'top1', status: 'ACTIVE', bid_count: '18' }),
      lot({ id: 'top3', status: 'ACTIVE', bid_count: '7' }),
      lot({ id: 'top2', status: 'ACTIVE', bid_count: '12' }),
      lot({ id: 'won', status: 'WON', bid_count: '50' }),
    ];
    expect(topLiveAuctions(input).map((a) => a.id)).toEqual(['top1', 'top2', 'top3']);
  });

  it('locks Hero to 100dvh overflow-hidden, elevates scroll indicator, and snaps cleanly between Hero and Section 2', () => {
    vi.useFakeTimers();
    const scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true });

    const target = document.createElement('div');
    target.id = 'auction-floor';
    Object.defineProperty(target, 'offsetTop', { value: 900, configurable: true });
    document.body.appendChild(target);

    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ...lot(), bids: [], extensions: [], server_time: '2026-11-26T00:00:00Z' }), { status: 200 })));

    const { container } = wrap(<HomeHero lots={[lot()]} />);
    const heroSection = container.querySelector('#hero-stage');
    expect(heroSection?.className).toContain('h-[100dvh]');
    expect(heroSection?.className).toContain('overflow-hidden');

    const scrollBtn = screen.getByRole('button', { name: /Cuộn để khám phá/i });
    expect(scrollBtn.parentElement?.className).toContain('bottom-8');
    expect(scrollBtn.parentElement?.className).toContain('sm:bottom-10');

    // Click scroll indicator snaps to section 2
    fireEvent.click(scrollBtn);
    expect(scrollTo).toHaveBeenCalledWith({ top: 900, behavior: 'smooth' });

    // Wait out snap lock cooldown, then test two-way wheel snap
    act(() => { vi.advanceTimersByTime(750); });
    scrollTo.mockClear();

    // 1) At top of Hero, light scroll down -> snaps to 900
    window.scrollY = 0;
    fireEvent.wheel(window, { deltaY: 25, deltaX: 0 });
    expect(scrollTo).toHaveBeenCalledWith({ top: 900, behavior: 'smooth' });

    act(() => { vi.advanceTimersByTime(750); });
    scrollTo.mockClear();

    // 2) At top of Section 2, light scroll up -> snaps back to Hero (0)
    window.scrollY = 900;
    fireEvent.wheel(window, { deltaY: -25, deltaX: 0 });
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });

    act(() => { vi.advanceTimersByTime(750); });
    scrollTo.mockClear();

    // 3) Deep below Section 2 -> free scroll (no snap hijack)
    window.scrollY = 1400;
    fireEvent.wheel(window, { deltaY: -40, deltaX: 0 });
    expect(scrollTo).not.toHaveBeenCalled();

    target.remove();
  });

  it('hides carousel controls, counter, and progress bar when only 1 LIVE lot exists', () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ...lot(), bids: [], extensions: [], server_time: '2026-11-26T00:00:00Z' }), { status: 200 })));

    wrap(<HomeHero lots={[lot({ id: 'only-one' })]} />);
    expect(screen.queryByRole('button', { name: 'Phiên trước' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Phiên tiếp theo' })).toBeNull();
    expect(screen.queryByTestId('hero-carousel-counter')).toBeNull();
    expect(screen.queryByTestId('hero-carousel-progress')).toBeNull();
    expect(screen.getByTestId('hero-live-badge')).toHaveTextContent('TRỰC TIẾP');
  });

  it('auto-advances every 10s, pauses on hover, and resets timer on manual arrow click', () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ...lot(), bids: [], extensions: [], server_time: '2026-11-26T00:00:00Z' }), { status: 200 })));

    const lots = [
      lot({ id: 'l1', product_title_snapshot: 'Lô Số Một', bid_count: '10' }),
      lot({ id: 'l2', product_title_snapshot: 'Lô Số Hai', bid_count: '8' }),
      lot({ id: 'l3', product_title_snapshot: 'Lô Số Ba', bid_count: '5' }),
    ];

    wrap(<HomeHero lots={lots} />);
    expect(screen.getByTestId('hero-carousel-counter')).toHaveTextContent('01 / 03');

    // Hover pauses the 10s timer
    const card = screen.getByTestId('hero-showcase-card');
    fireEvent.mouseEnter(card);
    act(() => {
      vi.advanceTimersByTime(12_000);
    });
    expect(screen.getByTestId('hero-carousel-counter')).toHaveTextContent('01 / 03');

    // Unhover resumes and advances after 10s
    fireEvent.mouseLeave(card);
    act(() => {
      vi.advanceTimersByTime(10_100);
    });
    expect(screen.getByTestId('hero-carousel-counter')).toHaveTextContent('02 / 03');

    // Manual next button advances to 03 / 03 and resets the 10s timer
    fireEvent.click(screen.getByRole('button', { name: 'Phiên tiếp theo' }));
    expect(screen.getByTestId('hero-carousel-counter')).toHaveTextContent('03 / 03');

    act(() => {
      vi.advanceTimersByTime(5_000);
    });
    expect(screen.getByTestId('hero-carousel-counter')).toHaveTextContent('03 / 03');

    act(() => {
      vi.advanceTimersByTime(5_200);
    });
    expect(screen.getByTestId('hero-carousel-counter')).toHaveTextContent('01 / 03');
  });

  it('preserves whitespace in compact MechanicalCountdown (e.g. "1 ngày 11:38")', () => {
    const serverTime = '2026-11-26T00:00:00Z';
    vi.useFakeTimers();
    vi.setSystemTime(new Date(serverTime));
    const deadline = '2026-11-27T11:38:00Z';
    const { container } = render(<MechanicalCountdown deadline={deadline} serverTime={serverTime} compact />);
    const el = container.querySelector('[aria-label]');
    expect(el?.getAttribute('aria-label')).toContain('1 ngày 11:38');
    // Ensure whitespace spans use whitespace-pre / non-breaking space instead of collapsing
    expect(el?.textContent?.replace(/\u00A0/g, ' ')).toBe('1 ngày 11:38');
  });

  it('renders CuratedShelf with bold-italic gold heading and unclipped category tabs', () => {
    wrap(
      <CuratedShelf
        categories={[
          { id: 'c1', code: 'CERAMIC', name: 'Gốm sứ cổ' },
          { id: 'c2', code: 'COLLECTIBLE', name: 'Đồ sưu tầm' },
        ]}
        category=""
        onCategory={vi.fn()}
        products={[]}
        pending={false}
        error={null}
        quick={{ busy: null, error: null, allowed: () => false, run: async () => false }}
      />,
    );

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent('Bộ sưu tập');
    expect(heading).not.toHaveTextContent('Tuyển Chọn');
    expect(heading.className).toContain('font-serif');
    expect(heading.className).toContain('font-bold');
    expect(heading.className).toContain('italic');
    expect(heading.className).toContain('text-[#D4B483]');
    expect(screen.queryByRole('tab', { name: 'Đồ sưu tầm' })).toBeDefined();
    expect(screen.getByRole('tab', { name: 'Đồ sưu tầm' })).toHaveClass('whitespace-nowrap');
  });

  it('omits Mã phiên SKU line on HeroAuctionShowcase while keeping aligned carousel controls', () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ...lot(), bids: [], extensions: [], server_time: '2026-11-26T00:00:00Z' }), { status: 200 })));

    const lots = [
      lot({ id: 'l1', sku_snapshot: 'KEYBOARD-01', product_title_snapshot: 'Bàn phím cơ cổ điển' }),
      lot({ id: 'l2', sku_snapshot: 'LAST-01', product_title_snapshot: 'Đồng hồ quả quýt vàng' }),
    ];
    wrap(<HomeHero lots={lots} />);

    const card = screen.getByTestId('hero-showcase-card');
    expect(card).not.toHaveTextContent(/Mã (lô|phiên)/i);
    expect(card).not.toHaveTextContent('KEYBOARD-01');
    expect(card).not.toHaveTextContent('LAST-01');
    expect(card).toHaveTextContent('Bàn phím cơ cổ điển');
    expect(screen.getByTestId('hero-carousel-counter')).toHaveTextContent('01 / 02');
  });

  it('renders abundant randomized gold fireflies with mixed negative/positive delays and 2s-6s durations', () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ...lot(), bids: [], extensions: [], server_time: '2026-11-26T00:00:00Z' }), { status: 200 })));

    wrap(<HomeHero lots={[lot()]} />);
    const container = screen.getByTestId('hero-fireflies');
    const fireflies = container.querySelectorAll<HTMLElement>('.nx-firefly');
    expect(fireflies.length).toBeGreaterThanOrEqual(35);
    expect(fireflies.length).toBeLessThanOrEqual(50);

    const delays: number[] = [];
    const durations = new Set<number>();
    for (const el of fireflies) {
      const sizePx = Number.parseFloat(el.style.width);
      const durSec = Number.parseFloat(el.style.animationDuration);
      const delaySec = Number.parseFloat(el.style.animationDelay);
      expect(sizePx).toBeGreaterThanOrEqual(2);
      expect(sizePx).toBeLessThanOrEqual(4);
      expect(durSec).toBeGreaterThanOrEqual(2);
      expect(durSec).toBeLessThanOrEqual(6);
      delays.push(delaySec);
      durations.add(durSec);
    }

    expect(delays.some((d) => d < 0)).toBe(true);
    expect(delays.some((d) => d > 0)).toBe(true);
    expect(durations.size).toBeGreaterThan(15);

    const variants = new Set(
      [...fireflies].map((el) =>
        ['nx-firefly--a', 'nx-firefly--b', 'nx-firefly--c'].find((v) => el.className.includes(v)),
      ),
    );
    expect(variants).toEqual(new Set(['nx-firefly--a', 'nx-firefly--b', 'nx-firefly--c']));
  });
});
