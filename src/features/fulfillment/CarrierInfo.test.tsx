import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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

  it('prints the tracking code with its barcode on the waybill, keeps the internal reference off it, and never says "môi trường thử"', () => {
    wrap(<ShipmentWaybill order={order} ship={ship()} updater={false} />);
    expect(screen.getByText('LY7FBK')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Mã vạch của LY7FBK' })).toBeInTheDocument();
    expect(screen.queryByTestId('request-reference')).toBeNull();
    expect(document.body.textContent).not.toMatch(/môi trường thử/i);
    expect(document.body.textContent).toContain('Vận đơn Giao Hàng Nhanh');
  });

  it('shows no barcode before there is a tracking code', () => {
    wrap(<ShipmentWaybill order={order} ship={ship({ tracking_code: null, request_status: 'FAILED' })} updater={false} />);
    expect(screen.queryByTestId('waybill-code')).toBeNull();
  });

  it('keeps the internal request reference for staff only', () => {
    wrap(<ShipmentWaybill order={order} ship={ship()} updater />);
    expect(screen.getByTestId('request-reference')).toHaveTextContent('NX-S-1');
  });

  const refused = () => ship({ request_status: 'FAILED', delivery_status: 'AWAITING_HANDOFF', tracking_code: null, version: 3, failure_reason: 'Khu vực này đang quá tải' });
  const failedOrder = { ...order, id: 'o1' } as OrderDetail;
  afterEach(() => vi.unstubAllGlobals());

  it('says why GHN refused and lets the seller try again as a new, nameable attempt', async () => {
    const fake = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fake);
    wrap(<ShipmentWaybill order={failedOrder} ship={refused()} updater={false} retryScope="seller" />);
    expect(screen.getByTestId('failure-reason')).toHaveTextContent('GHN trả lời: Khu vực này đang quá tải');
    expect(document.body.textContent).not.toContain('Truy vấn lại cùng tham chiếu');
    fireEvent.click(screen.getByRole('button', { name: /Tạo lại vận đơn/ }));
    await waitFor(() => expect(fake).toHaveBeenCalled());
    expect(String(fake.mock.calls[0][0])).toContain('/seller/orders/o1/shipment');
    expect(new Headers(fake.mock.calls[0][1].headers).get('Idempotency-Key')).toBe('shipment:o1:v3');
  });

  it('gives the buyer the reason but no retry button, and never offers to type in GHN’s answer', () => {
    const { unmount } = wrap(<ShipmentWaybill order={failedOrder} ship={refused()} updater={false} />);
    expect(screen.getByTestId('failure-reason')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
    unmount();
    wrap(<ShipmentWaybill order={failedOrder} ship={refused()} updater retryScope="operations" />);
    expect(screen.queryByRole('button', { name: /Đối soát/ })).toBeNull();
    expect(screen.getByRole('button', { name: /Tạo lại vận đơn/ })).toBeInTheDocument();
  });

  it('asks GHN again when its answer never came', () => {
    wrap(<ShipmentWaybill order={failedOrder} ship={ship({ request_status: 'UNKNOWN', delivery_status: 'AWAITING_HANDOFF', tracking_code: null })} updater={false} retryScope="seller" />);
    expect(screen.getByRole('button', { name: /Hỏi lại GHN/ })).toBeInTheDocument();
  });

  it('shows the GHN status next to the four steps, and no staff buttons or "no button" warning to a buyer', () => {
    wrap(<ShipmentJourney orderId="o1" ship={ship()} updater={false} />);
    expect(screen.getByTestId('carrier-status')).toHaveTextContent('Đang giao hàng');
    expect(screen.queryByRole('button')).toBeNull();
    expect(document.body.textContent).not.toMatch(/mô phỏng|Người bán không có nút/i);
  });
});
