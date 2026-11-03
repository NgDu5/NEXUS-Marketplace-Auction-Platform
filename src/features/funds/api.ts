import { queryOptions } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';
import type { FundsOverview, SalesReport, Withdrawal } from './types';

export const fundsKeys = { funds: ['seller-funds'] as const, withdrawals: ['seller-withdrawals'] as const, report: ['seller-sales-report'] as const };
export const REPORT_PAGE = 10;

export const fundsQuery = (enabled = true) => queryOptions({ queryKey: fundsKeys.funds, queryFn: () => api<FundsOverview>('/seller/funds'), enabled, refetchInterval: 10000 });

export const withdrawalsQuery = (enabled = true) => queryOptions({
  queryKey: fundsKeys.withdrawals, queryFn: () => api<Withdrawal[]>('/seller/withdrawals'), enabled,
  refetchInterval: (query) => (query.state.data?.some((w) => w.status === 'PROCESSING' || w.status === 'UNKNOWN') ? 3000 : 20000),
});

export const salesReportQuery = (from: string, to: string, page: number) => queryOptions({
  queryKey: [...fundsKeys.report, from, to, page],
  queryFn: () => api<SalesReport>(`/seller/reports/sales?page=${page}&size=${REPORT_PAGE}${from ? '&from=' + from : ''}${to ? '&to=' + to : ''}`),
  placeholderData: (previous) => previous,
});

export const requestWithdrawal = (amount: string, key: string) => command<Withdrawal>('/seller/withdrawals', { amount }, 'POST', key);
