import { describe, expect, it } from 'vitest';
import { NAV } from './layouts/nav';
import { resolveRoute } from './routes';
import { HIDDEN_PAGES, isHiddenPage } from '../shared/lib/hiddenPages';

describe('pages hidden for the time being', () => {
  it('have no menu entry in any workspace', () => {
    const links = Object.values(NAV).flatMap((workspace) => workspace.groups).flatMap((group) => group.items).map((item) => item.to);
    expect(links.filter(isHiddenPage)).toEqual([]);
    expect(links).toContain('operations/moderation');
    expect(links).toContain('seller/inventory/adjust');
  });

  it('cannot be opened by typing the address', () => {
    for (const page of HIDDEN_PAGES) expect(resolveRoute(page.split('/'))).toBeNull();
    expect(resolveRoute(['operations', 'moderation'])).not.toBeNull();
    expect(resolveRoute(['seller', 'inventory'])).not.toBeNull();
  });

  it('are recognised with a query, and their neighbours are not', () => {
    expect(isHiddenPage('seller/inventory/ledger?product=1')).toBe(true);
    expect(isHiddenPage('seller/inventory')).toBe(false);
    expect(isHiddenPage('operations/moderation')).toBe(false);
  });
});
