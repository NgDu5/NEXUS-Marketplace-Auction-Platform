import { describe, expect, it } from 'vitest';
import { actionLabels, auditAreaOf } from '../../shared/lib/labels';
import { auditSearchParams, defaultAuditFilters } from './model';
const now = Date.parse('2026-11-16T04:00:00Z');

describe('audit log', () => {
  it('puts each action in one part of the business', () => {
    expect(auditAreaOf('AUCTION_EVENT.MOVED')).toBe('auctions');
    expect(auditAreaOf('REFUND.SUCCEEDED')).toBe('cases');
    expect(auditAreaOf('PAYMENT.VERIFIED_CALLBACK')).toBe('orders');
    expect(auditAreaOf('USER.PASSWORD_CHANGED')).toBe('accounts');
    expect(auditAreaOf('SOMETHING.NEW')).toBe('other');
  });

  it('sends all filters to the server with Vietnamese action matches and a stable date for paging', () => {
    const filters = { q: ' dời ngày ', actor: 'USER', range: '1h', area: 'auctions' } as const;
    const params = auditSearchParams(filters, now, 0);
    expect(Object.fromEntries(params)).toEqual({
      q: 'dời ngày', actor: 'USER', scopes: 'AUCTION,AUCTION_EVENT', labelActions: 'AUCTION_EVENT.MOVED',
      page: '0', size: '25', since: '2026-11-16T03:00:00.000Z', until: '2026-11-16T04:00:00.000Z',
    });
    const next = auditSearchParams(filters, now, 1);
    expect(next.get('page')).toBe('1');
    expect(next.get('until')).toBe(params.get('until'));
    const other = auditSearchParams({ ...defaultAuditFilters, area: 'other' }, now, 0);
    expect(other.get('excludeScopes')).toBe('true');
    expect(other.get('scopes')?.split(',')).toContain('INVENTORY');
  });

  it('names every action the platform records, so the log never shows only a code', () => {
    for (const action of ['AUCTION_EVENT.MONTH_OPENED', 'CASE.DECISION', 'PRODUCT.APPROVED', 'WITHDRAWAL.SUCCEEDED', 'REPUTATION.PENALTY', 'PAYOUT.HELD', 'SELLER_APPLICATION.APPROVED', 'USER.STATUS']) expect(actionLabels[action]).toBeTruthy();
  });
});
