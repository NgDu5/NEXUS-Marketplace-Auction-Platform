export interface Funds { currency: 'VND'; pending: string; held: string; available: string; withdrawing: string; withdrawn: string; demo: boolean; as_of: string }

export type LedgerEntryType = 'ORDER_RELEASE' | 'WITHDRAW_HOLD' | 'WITHDRAW_SETTLE' | 'WITHDRAW_RELEASE';
export interface FundsLedgerLine {
  id: string; entry_type: LedgerEntryType; amount: string; order_id: string | null; withdrawal_id: string | null; available_after: string; withdrawing_after: string; withdrawn_after: string; created_at: string;
}
export interface FundsOverview { funds: Funds; ledger: FundsLedgerLine[] }

export type WithdrawalStatus = 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | 'UNKNOWN';
export interface Withdrawal {
  id: string; amount: string; status: WithdrawalStatus; provider: 'PAYOUT_SIMULATOR'; demo: true; notice: string; provider_reference: string | null; failure_reason: string | null; created_at: string; completed_at: string | null;
}

export type MoneyState = 'PENDING' | 'HELD' | 'RELEASED';
export interface SalesItem { product_id: string; title: string; sku: string; quantity: number; unit_price: string }
export interface SalesRow {
  order_id: string; order_number: string; order_status: string; paid_at: string; items: SalesItem[]; item_count: number; gross: string; fee: string; refund: string; net: string;
  money_state: MoneyState; released_at: string | null; shipping_subsidy?: string;
}
export interface SalesTotals { orders: number; items_sold: number; gross: string; fees: string; refunds: string; net: string; released: string; shipping_subsidy?: string }
export interface SalesReport {
  currency: 'VND'; timezone: string; from: string; to: string; totals: SalesTotals; balances: Funds; page: number; size: number; total_rows: number; rows: SalesRow[]; as_of: string;
}
