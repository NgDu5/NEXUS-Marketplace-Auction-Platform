import { describe, expect, it } from 'vitest';
import { NAV } from '../../app/layouts/nav';
import { resolveRoute } from '../../app/routes';

const allItems = () => Object.values(NAV).flatMap((nav) => nav.groups.flatMap((g) => g.items));

describe('seller programme routes and menus', () => {
  it('has a page for the seller programme and for the two staff queues, each behind its permission', () => {
    expect(resolveRoute(['seller', 'program'])).toMatchObject({ kind: 'private', title: 'Cấp tin cậy & gói', need: ['SELLER.PROGRAM.VIEW'] });
    expect(resolveRoute(['operations', 'sellers'])).toMatchObject({ kind: 'private', need: ['SELLER.VERIFY'] });
    expect(resolveRoute(['operations', 'payout-holds'])).toMatchObject({ kind: 'private', need: ['PAYABLE.HOLD'] });
  });

  it('offers two entries to list a product: one to sell, one to auction', () => {
    const items = allItems();
    expect(items.some((i) => i.to === 'seller/products/new?mode=sale')).toBe(true);
    expect(items.some((i) => i.to === 'seller/products/new?mode=auction')).toBe(true);
    expect(items.some((i) => i.to === 'seller/products/new')).toBe(false);
  });

  it('lists the seller programme and the staff queues in the menus', () => {
    const items = allItems();
    expect(items.some((i) => i.to === 'seller/program')).toBe(true);
    expect(items.some((i) => i.to === 'operations/sellers')).toBe(true);
    expect(items.some((i) => i.to === 'operations/payout-holds')).toBe(true);
  });
});
