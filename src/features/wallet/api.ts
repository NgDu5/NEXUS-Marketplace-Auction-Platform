import { queryOptions } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';

export type ProviderMode = 'SANDBOX' | 'SIMULATED' | 'WALLET';
export interface Wallet { id: string; currency: string; balance: string; min_topup: string; max_topup: string; provider_mode: Exclude<ProviderMode, 'WALLET'>; demo: boolean; notice: string }

export type LedgerSource = 'TOPUP' | 'ORDER_PAYMENT' | 'REFUND';
export interface LedgerEntry {
  id: string; entry_type: 'CREDIT' | 'DEBIT'; source: LedgerSource; amount: string; balance_after: string; reference: string | null;
  topup_id: string | null; payment_id: string | null; refund_id: string | null; order_id: string | null; order_number: string | null; created_at: string;
}

export type TopupStatus = 'PENDING' | 'UNKNOWN' | 'SUCCEEDED' | 'FAILED';
export interface Topup {
  id: string; status: TopupStatus; amount: string; provider_mode: Exclude<ProviderMode, 'WALLET'>; merchant_reference: string; payment_url?: string; initiated_at: string; verified_at: string | null; failure_code: string | null; note: string | null;
  expires_at?: string; resumable?: boolean;
}

export const walletKeys = { wallet: ['wallet'] as const, ledger: ['wallet', 'ledger'] as const, topups: ['wallet', 'topups'] as const };
export const LEDGER_PAGE = 20;

export const walletQuery = (enabled = true) => queryOptions({ queryKey: walletKeys.wallet, queryFn: () => api<Wallet>('/wallet'), enabled, refetchInterval: 15000 });
export const ledgerQuery = (source: string, page: number) => queryOptions({
  queryKey: [...walletKeys.ledger, source, page],
  queryFn: () => api<LedgerEntry[]>(`/wallet/ledger?page=${page}&size=${LEDGER_PAGE}${source ? '&source=' + source : ''}`),
  placeholderData: (previous) => previous,
});
export const topupsQuery = () => queryOptions({
  queryKey: walletKeys.topups, queryFn: () => api<Topup[]>('/wallet/topups'),
  refetchInterval: (query) => (query.state.data?.some((t) => t.status === 'PENDING' || t.status === 'UNKNOWN') ? 4000 : 20000),
});
export const topupQuery = (id: string, enabled = true) => queryOptions({
  queryKey: [...walletKeys.topups, id], queryFn: () => api<Topup>('/wallet/topups/' + id), enabled,
  refetchInterval: (query) => (query.state.data && (query.state.data.status === 'PENDING' || query.state.data.status === 'UNKNOWN') ? 2500 : false),
});

export const startTopup = (amount: string, key: string) => command<Topup>('/wallet/topups', { amount }, 'POST', key);

export const resumeTopup = (id: string) => command<Topup>('/wallet/topups/' + id + '/resume');
