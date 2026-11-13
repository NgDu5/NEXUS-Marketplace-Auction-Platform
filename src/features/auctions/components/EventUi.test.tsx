import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { AuctionDetail, AuctionEvent, EventQuota } from '../types';
import { EventPicker } from './EventPicker';
import { EventsBand } from './EventsBand';
import { ExtensionHistory } from './ExtensionHistory';

const ev = (id: string, kind: AuctionEvent['kind'], phase: AuctionEvent['phase'], extra: Partial<AuctionEvent> = {}): AuctionEvent => ({
  id, slot_key: id, kind, starts_at: '2026-10-27T17:00:00Z', base_ends_at: '2026-10-28T17:00:00Z', phase, lot_count: 0, running_lots: 0, server_time: '2026-10-27T17:00:01Z', ...extra,
});
const quota = (event_id: string, used: number): EventQuota => ({ event_id, limit: 3, used, remaining: 3 - used });

describe('event picker and the 3-lot quota', () => {
  it('shows used/3 per event, disables an event without a free slot and never offers a finished event', () => {
    const onChange = vi.fn();
    render(<EventPicker events={[ev('wed', 'WEDNESDAY', 'RUNNING'), ev('fri', 'FRIDAY', 'UPCOMING'), ev('old', 'WEDNESDAY', 'BASE_ENDED')]} quota={[quota('wed', 3), quota('fri', 1)]} value="" onChange={onChange} />);
    expect(screen.getByText(/Đã đăng 3\/3 sản phẩm — hết suất/)).toBeInTheDocument();
    expect(screen.getByText(/Đã đăng 1\/3 sản phẩm · còn 2 suất/)).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(2);
    const [wed, fri] = screen.getAllByRole('radio') as HTMLInputElement[];
    expect(wed).toBeDisabled();
    expect(fri).toBeEnabled(); expect(fri).not.toBeChecked();
    fireEvent.click(wed);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByLabelText(/Phiên thứ Sáu/));
    expect(onChange).toHaveBeenCalledWith('fri');
    expect(screen.getByLabelText(/Phiên thứ Tư/)).toBeDisabled();
  });

  it('counts each event on its own (Wednesday full, Friday empty) and states the +60 s rule without BIN or fixed end', () => {
    render(<EventPicker events={[ev('wed', 'WEDNESDAY', 'RUNNING'), ev('fri', 'FRIDAY', 'UPCOMING')]} quota={[quota('wed', 3)]} value="" onChange={() => undefined} />);
    expect(screen.getByText(/Đã đăng 0\/3 sản phẩm · còn 3 suất/)).toBeInTheDocument();
    expect(screen.getByText(/cộng thêm 60 giây, không giới hạn số lần/)).toBeInTheDocument();
    expect(screen.queryByText(/mua ngay|BIN/i)).not.toBeInTheDocument();
  });

  it('explains when no event accepts lots', () => {
    render(<EventPicker events={[ev('old', 'WEDNESDAY', 'BASE_ENDED')]} quota={[]} value="" onChange={() => undefined} />);
    expect(screen.getByRole('status')).toHaveTextContent('Chưa có phiên chung nào còn nhận sản phẩm');
  });

  it('renders dynamic quota limit (item.limit) correctly when configured to values other than 3', () => {
    const customQuota: EventQuota[] = [
      { event_id: 'wed', limit: 5, used: 2, remaining: 3 },
      { event_id: 'fri', limit: 8, used: 8, remaining: 0 },
    ];
    render(
      <EventPicker
        events={[ev('wed', 'WEDNESDAY', 'RUNNING'), ev('fri', 'FRIDAY', 'UPCOMING')]}
        quota={customQuota}
        value=""
        onChange={() => undefined}
      />
    );
    expect(screen.getByText(/Đã đăng 2\/5 sản phẩm · còn 3 suất/)).toBeInTheDocument();
    expect(screen.getByText(/Đã đăng 8\/8 sản phẩm — hết suất/)).toBeInTheDocument();
  });
});

describe('events band', () => {
  it('keeps an event whose base window ended visible while lots are still being extended', () => {
    render(<EventsBand events={[ev('wed', 'WEDNESDAY', 'BASE_ENDED', { lot_count: 3, running_lots: 2 })]} />);
    expect(screen.getByText('Hết giờ cơ sở')).toBeInTheDocument();
    expect(screen.getByText(/2 đang diễn ra/)).toBeInTheDocument();
    expect(screen.getByText(/còn sản phẩm đang được gia hạn/)).toBeInTheDocument();
  });
  it('renders nothing without events', () => {
    const { container } = render(<EventsBand events={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('extension history', () => {
  const lot = (extensions: AuctionDetail['extensions'], status: AuctionDetail['status'] = 'ACTIVE') => ({ status, extensions }) as AuctionDetail;
  it('lists every +60 s extension in order, with no cap', () => {
    const xs = Array.from({ length: 5 }, (_, i) => ({ bid_sequence: i + 2, previous_ends_at: `2026-10-28T10:0${i}:00Z`, new_ends_at: `2026-10-28T10:0${i + 1}:00Z`, created_at: '2026-10-28T09:59:00Z' }));
    render(<ExtensionHistory a={lot(xs)} />);
    expect(screen.getAllByText(/\(\+60 giây\)/)).toHaveLength(5);
    expect(screen.getByText(/Lượt đặt giá #6/)).toBeInTheDocument();
  });
  it('says there is none yet while open, and none at all once ended', () => {
    const { rerender } = render(<ExtensionHistory a={lot([])} />);
    expect(screen.getByText('Chưa có lần gia hạn nào.')).toBeInTheDocument();
    rerender(<ExtensionHistory a={lot([], 'WON')} />);
    expect(screen.getByText('Phiên không có lần gia hạn nào.')).toBeInTheDocument();
  });
});
