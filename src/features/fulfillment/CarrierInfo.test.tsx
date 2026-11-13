import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ShipmentJourney } from './components/ShipmentJourney';
import { ShipmentWaybill } from './components/ShipmentWaybill';
import { carrierStatusLabel } from './ghnStatus';
import type { OrderDetail, Shipment } from '../orders/types';

const ship = (over: Partial<Shipment> = {}): Shipment => ({
  id: 's1', order_id: 'o1', carrier_code: 'GHN', provider_mode: 'SANDBOX', request_reference: 'NX-S-1', request_hash: 'h', tracking_code: 'LY7FBK', request_status: 'SUCCEEDED', delivery_status: 'IN_TRANSIT',
  carrier_event_at: null, last_synced_at: null, handed_over_at: null, delivered_at: null, version: 1, created_at: '', updated_at: '', carrier_status: 'delivering', ...over,
});
const order = { pickup_contact_name_snapshot: 'Pickup A', pickup_address_snapshot: '25 Nguyễn Huệ', recipient_name: 'Buyer A', delivery_address: '5 NTMK' } as unknown as OrderDetail;
const wrap = (node: React.ReactNode) => render(<QueryClientProvider client={new QueryClient()}>{node}</QueryClientProvider>);

describe('carrier information shown to buyer and seller', () => {
  it('names the GHN status in words people use and keeps unknown words as they come', () => {
    expect(carrierStatusLabel('delivering')).toBe('Đang giao hàng');
    expect(carrierStatusLabel('picked')).toBe('Đã lấy hàng');
    expect(carrierStatusLabel('brand_new_word')).toBe('brand_new_word');
    expect(carrierStatusLabel(null)).toBeNull();
  });

  it('does not repeat the tracking code or the internal reference on the waybill (the code is shown with the delivery details), and never says "môi trường thử"', () => {
    wrap(<ShipmentWaybill order={order} ship={ship()} updater={false} />);
    expect(screen.queryByText('LY7FBK')).toBeNull();
    expect(screen.queryByTestId('request-reference')).toBeNull();
    expect(document.body.textContent).not.toMatch(/môi trường thử/i);
    expect(document.body.textContent).toContain('Vận đơn Giao Hàng Nhanh');
  });

  it('keeps the internal request reference for staff only', () => {
    wrap(<ShipmentWaybill order={order} ship={ship()} updater />);
    expect(screen.getByTestId('request-reference')).toHaveTextContent('NX-S-1');
  });

  it('shows the GHN status next to the four steps, and no staff buttons or "no button" warning to a buyer', () => {
    wrap(<ShipmentJourney orderId="o1" ship={ship()} updater={false} />);
    expect(screen.getByTestId('carrier-status')).toHaveTextContent('Đang giao hàng');
    expect(screen.queryByRole('button')).toBeNull();
    expect(document.body.textContent).not.toMatch(/mô phỏng|Người bán không có nút/i);
  });
});
