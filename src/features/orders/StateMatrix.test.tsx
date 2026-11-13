import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StateMatrix } from './components/StateMatrix';
import type { OrderDetail, PaymentAttempt, Shipment } from './types';

const order = (extra: Partial<OrderDetail>) => ({ id: 'o1', status: 'PAID', payment_review_status: 'NONE', payment_due_at: '2099-01-01T00:00:00Z', cancel_reason: null, payments: [], ...extra }) as unknown as OrderDetail;
const ship = (extra: Partial<Shipment>) => ({ id: 's1', delivery_status: 'AWAITING_HANDOFF', request_status: 'SUCCEEDED', ...extra }) as unknown as Shipment;

describe('the order state is one box', () => {
  it('shows exactly one status box with one title for every state', () => {
    for (const status of ['AWAITING_PAYMENT', 'PAID', 'PREPARING', 'IN_DELIVERY', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'REFUNDED'] as const) {
      const { unmount } = render(<StateMatrix o={order({ status })} pay={undefined} ship={null} />);
      expect(screen.getAllByRole('status')).toHaveLength(1);
      expect(screen.getByTestId('order-state')).toBeInTheDocument();
      expect(document.querySelectorAll('[data-axis]')).toHaveLength(0);
      unmount();
    }
  });

  it('says the parcel is on its way, or that the delivery failed', () => {
    const { rerender } = render(<StateMatrix o={order({ status: 'IN_DELIVERY' })} pay={undefined} ship={ship({ delivery_status: 'IN_TRANSIT' })} />);
    expect(screen.getByTestId('order-state')).toHaveTextContent('Đang giao');
    rerender(<StateMatrix o={order({ status: 'IN_DELIVERY' })} pay={undefined} ship={ship({ delivery_status: 'DELIVERY_FAILED' })} />);
    expect(screen.getByTestId('order-state')).toHaveTextContent('Giao hàng chưa thành công');
  });

  it('puts a payment problem first, and a pending payment asks the buyer not to pay twice', () => {
    const { rerender } = render(<StateMatrix o={order({ status: 'PAID', payment_review_status: 'REQUIRED' })} pay={undefined} ship={null} />);
    expect(screen.getByTestId('order-state')).toHaveTextContent('Chờ đối soát thanh toán');
    rerender(<StateMatrix o={order({ status: 'AWAITING_PAYMENT' })} pay={{ status: 'PENDING' } as unknown as PaymentAttempt} ship={null} />);
    expect(screen.getByTestId('order-state')).toHaveTextContent('Đang xác minh thanh toán');
    expect(screen.getByTestId('order-state')).toHaveTextContent('không thanh toán lại');
  });
});
