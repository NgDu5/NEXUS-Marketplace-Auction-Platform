import { describe, expect, it } from 'vitest';
import { plainSystemText, systemText } from './systemText';

const A = '2511c616-3938-4d5b-936a-73022e2c8a77';
const B = '7286064b-a7c1-4080-b164-5d48c5c067f2';
/** Sentences the server writes today (audit details, stock reasons, money notes). */
const SERVER = [
  `COMPLAINT NOT_RECEIVED · ${A}`, `CANCEL_REQUEST · ${A}`, `COMPLAINT · ${A}`, `APPROVE · ${A}`, '2026-12: 9 new of 9',
  `${A} 2026-11-27T17:00:00Z -> 2026-11-28T17:00:00Z (2 lots): Trùng lịch nghỉ`, '5 minute demo event',
  'Fixed end below the reserve; hold released', 'Fixed end without bids; hold released', `Bought at the buy-it-now price 900000 VND; order ${A}`,
  'Winner payment deadline passed after verified non-payment; no runner-up', 'Auction winner order', `Relisted as ${A} in event 2026-12-02-WEDNESDAY`,
  `${A} opening stock 3`, 'Submitted for moderation', 'Approved', 'Rejected', 'CER ACTIVE -> INACTIVE', 'Seller started preparation',
  'SIMULATED label intent committed before adapter call', 'SIMULATED SUCCEEDED', 'GHN SUCCEEDED LBX123', `Accepted return for case ${A}`,
  `Delivery failed, parcel returned (case ${A})`, `packing photo for order ${A}`, 'Checkout atomic snapshots/reservations; coupons NEXUS10',
  'SELLER account provisioned, e-mail verified', 'BUYER account created from a verified Google identity', 'Verified Google identity linked to the existing BUYER account',
  'Other sessions signed out', 'All sessions signed out', 'Reset code sent', 'A refresh token that was already used was presented again; the session was revoked',
  `Target ${A} role BUYER -> SUPPORT`, `${A} LOCKED`, 'Role ADMIN count 40', 'INDIVIDUAL', `User ${A}`,
  'Net 100000 VND released to the available balance (gross 100000, fee 0, refund 0)', 'VIP 199000 VND until 2026-12-25T00:00:00Z',
  'SIMULATED withdrawal of 50000 VND reserved', 'SIMULATED payout 50000 VND', 'SIMULATED payout failed; 10000 VND returned to available',
  'No verified answer; 4000 VND stays reserved', 'No verified answer', 'No result was recorded for this request; money stays reserved until a verified outcome',
  'SIMULATED provider intent; no real money', 'VNPAY sandbox intent; no real money', 'Reconciliation query had no verified final result',
  'NXP014 SUCCEEDED VNPAY-SANDBOX', 'NXP014 extra 140900', 'Refund of 140900 closed by hand as FAILED on VNPAY_SUPPORT TICKET-1', 'VNPAY sandbox refund of 140900 requested (R1)',
  'SIMULATED refund of 1000', 'SIMULATED provider confirmed 1000', 'SIMULATED provider declined', 'Simulated provider gave no final answer',
  'SIMULATED verified query SUCCEEDED', 'VNPAY querydr FAILED', 'VNPAY refused the refund (91)', 'VNPAY is processing the refund (05); not final',
  'Unclear or uncorrelated VNPAY refund answer (99)', 'No authentic answer of the VNPAY refund API', 'Buyer confirmed receipt', 'Receipt window elapsed without a complaint',
  'Full refund of the sale succeeded', `Bid suspension for 7 days after the violation ${B}`, `Lifted because the violation ${B} was reversed`,
  'Auction cancelled', 'Auction has no bids', 'Auction hold transferred', 'Opening stock at product creation', 'Transaction reservation',
  'One unit held; fixed end, SIMULATED demo', 'Demo opening stock', 'Demo checkout',
  'Fake data only; payments and shipping SIMULATED, no real funds or carrier',
  'Handoff inferred from verified carrier event; handed_over_at is evidence time, not exact physical handoff time',
  'Verified adapter event; exception reason may be recorded separately',
];
const ENGLISH = /\b(the|of|for|and|with|new|released|requested|provider|account|session|order|case|stock|refund|payout|bank|hold|query|answer|Fixed|Auction|Seller|Buyer|Demo|Approved|Rejected|Reset|Other|All|Net|until|reserved|closed|declined|confirmed)\b/;

describe('server sentences on screen', () => {
  it.each(SERVER)('puts %s into Vietnamese', (english) => {
    const shown = systemText(english);
    expect(shown).not.toBe(english);
    expect(shown.replace(/VNPAY_SUPPORT|VNPAY|TICKET-1|NXP014|LBX123|CER|VIP|SIMULATED/g, '')).not.toMatch(ENGLISH);
    expect(shown).not.toContain(A);
  });
  it('never touches a sentence a person wrote', () => {
    for (const own of ['Hàng bị vỡ khi nhận', 'Package arrived broken, please refund the order', 'NX-1234 chưa giao']) expect(systemText(own)).toBe(own);
  });
  it('rewrites only the sentence fields of an answer', () => {
    expect(plainSystemText({ rows: [{ action: 'SELLER_FUNDS.RELEASED', details: 'Reset code sent', title: 'Reset code sent' }] }))
      .toEqual({ rows: [{ action: 'SELLER_FUNDS.RELEASED', details: 'Đã gửi mã đặt lại mật khẩu', title: 'Reset code sent' }] });
  });
});
