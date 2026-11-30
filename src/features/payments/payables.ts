import { queryOptions } from '@tanstack/react-query';
import { api } from '../../shared/api/client';

export interface Payable {
  id: string; order_id: string; order_number: string; seller_id: string; seller_name: string; goods_amount: string; shipping_fee: string; fee_bps: number; platform_fee: string; net_amount: string; seller_shipping_discount?: string;
  status: 'PENDING' | 'PAID_OUT'; eligible_at: string; payout_reference: string | null; paid_out_at: string | null;
}
export const payableKeys = { mine: ['payables', 'mine'] as const, all: ['payables', 'all'] as const };
export const myPayablesQuery = () => queryOptions({ queryKey: payableKeys.mine, queryFn: () => api<Payable[]>('/seller/payables') });
export const allPayablesQuery = (status: string) => queryOptions({ queryKey: [...payableKeys.all, status], queryFn: () => api<Payable[]>('/admin/payables' + (status ? '?status=' + status : '')) });
