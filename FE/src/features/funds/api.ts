import { queryOptions } from '@tanstack/react-query';
import { api, command, download } from '../../shared/api/client';
import type { FundsOverview, SalesReport, Withdrawal } from './types';

export const fundsKeys = { funds: ['seller-funds'] as const, withdrawals: ['seller-withdrawals'] as const, report: ['seller-sales-report'] as const };
export const REPORT_PAGE = 10;

export const fundsQuery = (enabled = true) => queryOptions({ queryKey: fundsKeys.funds, queryFn: () => api<FundsOverview>('/seller/funds'), enabled, refetchInterval: 20000 });

export const withdrawalsQuery = (enabled = true) => queryOptions({
  queryKey: fundsKeys.withdrawals, queryFn: () => api<Withdrawal[]>('/seller/withdrawals'), enabled,
  refetchInterval: (query) => (query.state.data?.some((w) => w.status === 'PROCESSING' || w.status === 'UNKNOWN') ? 3000 : 20000),
});

export const salesReportQuery = (from: string, to: string, page: number) => queryOptions({
  queryKey: [...fundsKeys.report, from, to, page],
  queryFn: () => api<SalesReport>(`/seller/reports/sales?page=${page}&size=${REPORT_PAGE}${from ? '&from=' + from : ''}${to ? '&to=' + to : ''}`),
  placeholderData: (previous) => previous,
});

/** The report of a period as a spreadsheet file, handed to the browser as a download. */
export async function downloadSalesReport(from: string, to: string): Promise<string> {
  const { blob, filename } = await download(`/seller/reports/sales/export?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = filename;
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return filename;
}

export const requestWithdrawal = (amount: string, key: string) => command<Withdrawal>('/seller/withdrawals', { amount }, 'POST', key);
