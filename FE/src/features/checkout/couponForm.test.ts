import { describe, expect, it } from 'vitest';
import { emptyForm, isoToVnDay, lastDayOf, percentBps, validate, vnDayEndIso, vnDayStartIso, wholeNumber, type CouponFormValues } from './couponForm';

const NOW = Date.parse('2026-11-20T03:00:00Z');
const form = (over: Partial<CouponFormValues> = {}): CouponFormValues => ({ ...emptyForm(NOW), title: 'Khuyến mãi cuối tháng', kind: 'AMOUNT', amount: '20000', minOrder: '0', ...over });

describe('money fields take a plain positive whole number and never clean up what was typed', () => {
  it('refuses a minus, a plus, letters and decimals instead of turning -50000 into 50000', () => {
    expect(wholeNumber('-50000').error).toMatch(/số nguyên dương/);
    expect(wholeNumber('+50000').error).toBeDefined();
    expect(wholeNumber('abc').error).toBeDefined();
    expect(wholeNumber('5,5').error).toBeDefined();
    expect(wholeNumber('5 000').error).toBeDefined();
  });
  it('accepts a number with or without Vietnamese thousands dots, and treats empty as empty', () => {
    expect(wholeNumber('50000').value).toBe(50000);
    expect(wholeNumber('50.000').value).toBe(50000);
    expect(wholeNumber('1.250.000').value).toBe(1250000);
    expect(wholeNumber('  ').empty).toBe(true);
    expect(wholeNumber('5.00').error).toBeDefined();
  });
  it('reads a percentage with a comma or a dot and at most two decimals', () => {
    expect(percentBps('10').bps).toBe(1000);
    expect(percentBps('12,5').bps).toBe(1250);
    expect(percentBps('0.01').bps).toBe(1);
    expect(percentBps('0').error).toBeDefined();
    expect(percentBps('100,5').error).toBeDefined();
    expect(percentBps('10.555').error).toBeDefined();
    expect(percentBps('51', 50).error).toMatch(/50%/);
  });
});

describe('a campaign runs by whole days in Vietnam time, whatever the browser says', () => {
  it('starts at 00:00 of its first day and ends with its last day, which is the start of the day after', () => {
    expect(vnDayStartIso('2026-11-30')).toBe('2026-11-29T17:00:00.000Z');
    expect(vnDayEndIso('2026-11-30')).toBe('2026-11-30T17:00:00.000Z');
    expect(vnDayEndIso('2026-12-31')).toBe('2026-12-31T17:00:00.000Z');
    expect(vnDayStartIso('')).toBeNull();
    expect(vnDayStartIso('2026-02-31')).toBeNull();
  });
  it('shows an instant back as the same Vietnam date, and the last day of a campaign from its end', () => {
    expect(isoToVnDay('2026-11-29T17:00:00.000Z')).toBe('2026-11-30');
    expect(isoToVnDay(vnDayStartIso('2026-12-31')!)).toBe('2026-12-31');
    expect(lastDayOf(vnDayEndIso('2026-12-31')!)).toBe('2026-12-31');
  });
});

describe('the form says what is wrong field by field and builds the request when nothing is', () => {
  it('builds the body of an amount coupon, leaves the code out when empty and the ceiling out when blank', () => {
    const r = validate(form(), true, NOW);
    expect(r.errors).toEqual({});
    expect(r.body).toMatchObject({ title: 'Khuyến mãi cuối tháng', kind: 'AMOUNT', amount: '20000', minOrder: '0', perUserLimit: 1 });
    expect(r.body).not.toHaveProperty('productId');
    expect(r.body).not.toHaveProperty('code');
    expect(r.body).not.toHaveProperty('maxDiscount');
    expect(r.body).not.toHaveProperty('newBuyerOnly');
  });
  it('flags each bad field and builds nothing', () => {
    const r = validate(form({ title: 'ab', amount: '-50000', minOrder: 'x', perUserLimit: '0', totalLimit: '0', code: '!!' }), true, NOW);
    expect(r.body).toBeUndefined();
    expect(Object.keys(r.errors).sort()).toEqual(['amount', 'code', 'minOrder', 'perUserLimit', 'title', 'totalLimit']);
  });
  it('holds a shop to its own ceilings', () => {
    expect(validate(form({ amount: '6000000' }), true, NOW).errors.amount).toMatch(/5\.000\.000/);
    expect(validate(form({ amount: '6000000' }), false, NOW).errors.amount).toBeUndefined();
    expect(validate(form({ kind: 'PERCENT', percent: '60', amount: '', maxDiscount: '50000' }), true, NOW).errors.percent).toMatch(/50%/);
  });
  it('requires the ceiling of a percent campaign and of free shipping, for a shop and for the platform alike', () => {
    for (const shop of [true, false]) {
      expect(validate(form({ kind: 'PERCENT', percent: '10', amount: '' }), shop, NOW).errors.maxDiscount).toMatch(/Nhập/);
      expect(validate(form({ kind: 'FREESHIP', amount: '' }), shop, NOW).errors.maxDiscount).toMatch(/Nhập/);
      expect(validate(form({ kind: 'PERCENT', percent: '10', amount: '', maxDiscount: '50000' }), shop, NOW).body).toMatchObject({ percentBps: 1000, maxDiscount: '50000' });
    }
    // a fixed amount has nothing to cap
    expect(validate(form(), true, NOW).errors.maxDiscount).toBeUndefined();
  });
  it('requires the minimum order, and 0 is an answer', () => {
    expect(validate(form({ minOrder: '' }), true, NOW).errors.minOrder).toMatch(/Nhập đơn tối thiểu/);
    expect(validate(form({ minOrder: '   ' }), true, NOW).errors.minOrder).toMatch(/0 nếu không yêu cầu/);
    expect(validate(form({ minOrder: '0' }), true, NOW).body).toMatchObject({ minOrder: '0' });
    expect(validate(form({ minOrder: '150.000' }), true, NOW).body).toMatchObject({ minOrder: '150000' });
  });
  it('limits a shop campaign to one product, but not together with a category and not for the platform or for shipping', () => {
    expect(validate(form({ productId: 'p1' }), true, NOW).body).toMatchObject({ productId: 'p1' });
    expect(validate(form({ productId: 'p1' }), false, NOW).body).not.toHaveProperty('productId');
    expect(validate(form({ kind: 'FREESHIP', amount: '', maxDiscount: '20000', productId: 'p1' }), true, NOW).body).not.toHaveProperty('productId');
    expect(validate(form({ productId: 'p1', categoryId: 'c1' }), true, NOW).errors.productId).toMatch(/không chọn cả hai/);
  });
  it('refuses below 1.000 ₫, an end day before the start day, and an end day that is already past', () => {
    expect(validate(form({ amount: '500' }), true, NOW).errors.amount).toMatch(/1\.000/);
    expect(validate(form({ startsAt: '2026-11-25', endsAt: '2026-11-24' }), true, NOW).errors.endsAt).toMatch(/không được trước/);
    expect(validate(form({ startsAt: '2026-01-01', endsAt: '2026-01-02' }), true, NOW).errors.endsAt).toMatch(/đã qua/);
  });
  it('a one-day campaign (same start and end day) is valid, and today is still running at 23:59', () => {
    expect(validate(form({ startsAt: '2026-11-20', endsAt: '2026-11-20' }), true, NOW).errors).toEqual({});
    expect(validate(form({ startsAt: '2026-11-20', endsAt: '2026-11-20' }), true, Date.parse('2026-11-20T16:59:00Z')).errors).toEqual({});
    expect(validate(form({ startsAt: '2026-11-20', endsAt: '2026-11-20' }), true, Date.parse('2026-11-20T17:00:00Z')).errors.endsAt).toMatch(/đã qua/);
  });
  it('sends the days as instants of Vietnam time and the "new buyer" condition only when ticked', () => {
    const r = validate(form({ startsAt: '2026-11-21', endsAt: '2026-11-30', newBuyerOnly: true, code: ' chaoban ' }), true, NOW);
    expect(r.body).toMatchObject({ startsAt: '2026-11-20T17:00:00.000Z', endsAt: '2026-11-30T17:00:00.000Z', newBuyerOnly: true, code: 'CHAOBAN' });
  });
  it('does not allow "new buyer" on an automatic gift', () => {
    expect(validate(form({ grantOn: 'SIGNUP', newBuyerOnly: true }), false, NOW).errors.newBuyerOnly).toBeDefined();
  });
});
