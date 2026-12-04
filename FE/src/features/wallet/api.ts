import { queryOptions } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';

export type ProviderMode = 'SANDBOX' | 'SIMULATED' | 'WALLET';
export interface Wallet {
  id: string; currency: string; balance: string; min_topup: string; max_topup: string; provider_mode: Exclude<ProviderMode, 'WALLET'>; demo: boolean; notice: string;
  min_withdraw: string; daily_withdraw_limit: string; withdrawing: string;
}

export type LedgerSource = 'TOPUP' | 'ORDER_PAYMENT' | 'REFUND' | 'WITHDRAWAL' | 'WITHDRAWAL_RETURN';
export interface LedgerEntry {
  id: string; entry_type: 'CREDIT' | 'DEBIT'; source: LedgerSource; amount: string; balance_after: string; reference: string | null;
  topup_id: string | null; payment_id: string | null; refund_id: string | null; withdrawal_id?: string | null; order_id: string | null; order_number: string | null; created_at: string;
}

export interface BankOption { code: string; name: string }
/** A linked account: the number is already masked by the server and the holder is the name the bank showed. */
export interface BankAccount { id: string; bank_code: string; bank_name: string; account_number: string; account_holder: string; created_at: string }
export type WithdrawalStatus = 'PROCESSING' | 'UNKNOWN' | 'SUCCEEDED' | 'FAILED';
export interface Withdrawal {
  id: string; status: WithdrawalStatus; amount: string; bank_code: string; bank_name: string; account_number: string; account_holder: string; reference: string; bank_transaction_id?: string;
  failure_code?: string; note?: string; requested_at: string; finished_at?: string; expected_at?: string;
}

export type TopupStatus = 'PENDING' | 'UNKNOWN' | 'SUCCEEDED' | 'FAILED';
export interface Topup {
  id: string; status: TopupStatus; amount: string; provider_mode: Exclude<ProviderMode, 'WALLET'>; merchant_reference: string; payment_url?: string; initiated_at: string; verified_at: string | null; failure_code: string | null; note: string | null;
  expires_at?: string; resumable?: boolean;
}

export const walletKeys = { wallet: ['wallet'] as const, ledger: ['wallet', 'ledger'] as const, topups: ['wallet', 'topups'] as const };
export const LEDGER_PAGE = 20;

export const walletQuery = (enabled = true) => queryOptions({ queryKey: walletKeys.wallet, queryFn: () => api<Wallet>('/wallet'), enabled, refetchInterval: 30000 });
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

export const withdrawKeys = { banks: ['wallet', 'banks'] as const, accounts: ['wallet', 'accounts'] as const, withdrawals: ['wallet', 'withdrawals'] as const };
export const banksQuery = (enabled = true) => queryOptions({ queryKey: withdrawKeys.banks, queryFn: () => api<BankOption[]>('/wallet/banks'), enabled, staleTime: 600000 });
export const accountsQuery = (enabled = true) => queryOptions({ queryKey: withdrawKeys.accounts, queryFn: () => api<BankAccount[]>('/wallet/bank-accounts'), enabled });
/** While a transfer is with the bank the list is asked again every two seconds; otherwise every twenty. */
export const withdrawalsQuery = (enabled = true) => queryOptions({
  queryKey: withdrawKeys.withdrawals, queryFn: () => api<Withdrawal[]>('/wallet/withdrawals'), enabled,
  refetchInterval: (query) => (query.state.data?.some((w) => w.status === 'PROCESSING' || w.status === 'UNKNOWN') ? 2000 : 20000),
});
export const linkAccount = (bankCode: string, accountNumber: string, accountHolder: string) =>
  command<BankAccount>('/wallet/bank-accounts', { bankCode, accountNumber, ...(accountHolder ? { accountHolder } : {}) });
export const unlinkAccount = (id: string) => command<{ removed: boolean }>('/wallet/bank-accounts/' + id, undefined, 'DELETE');
export const withdraw = (accountId: string, amount: string, key: string) => command<Withdrawal>('/wallet/withdrawals', { accountId, amount }, 'POST', key);
