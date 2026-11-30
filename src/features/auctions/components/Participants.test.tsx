import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Participants } from './Participants';

describe('số người tham gia đấu giá', () => {
  it('says how many different people bid and how many bids that makes', () => {
    render(<Participants a={{ bidder_count: '4', bid_count: '15' }} />);
    expect(screen.getByTestId('participants')).toHaveTextContent('4 người tham gia · 15 lượt đặt giá');
  });

  it('says plainly that nobody has bid yet instead of showing zeros', () => {
    render(<Participants a={{ bidder_count: '0', bid_count: '0' }} compact />);
    expect(screen.getByTestId('participants')).toHaveTextContent('Chưa có người tham gia');
    expect(screen.getByTestId('participants')).not.toHaveTextContent('0 lượt');
  });

  it('tolerates a server that has not sent the count yet', () => {
    render(<Participants a={{ bid_count: '2' } as never} />);
    expect(screen.getByTestId('participants')).toHaveTextContent('Chưa có người tham gia');
  });
});
