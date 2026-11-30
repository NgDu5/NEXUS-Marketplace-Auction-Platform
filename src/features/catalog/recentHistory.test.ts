import { beforeEach, describe, expect, it } from 'vitest';
import { clearRecentProducts, readRecentProducts, rememberProduct } from './recentHistory';

const id = (n: number) => '01234567-89ab-cdef-abcd-' + String(n).padStart(12, '0');

beforeEach(() => window.localStorage.clear());

describe('recently viewed products', () => {
  it('keeps 20 valid ids with the most recent visit first and moves duplicates forward', () => {
    for (let n = 1; n <= 21; n += 1) rememberProduct('guest', id(n));
    rememberProduct('guest', id(3));
    rememberProduct('guest', 'not-a-product');
    const ids = readRecentProducts('guest');
    expect(ids).toHaveLength(20);
    expect(ids.slice(0, 3)).toEqual([id(3), id(21), id(20)]);
    expect(ids).not.toContain(id(1));
    expect(new Set(ids).size).toBe(20);
  });

  it('separates the guest history and different signed-in accounts on one browser', () => {
    rememberProduct('guest', id(1));
    rememberProduct('buyer-a', id(2));
    rememberProduct('buyer-b', id(3));
    clearRecentProducts('buyer-a');
    expect(readRecentProducts('buyer-a')).toEqual([]);
    expect(readRecentProducts('buyer-b')).toEqual([id(3)]);
    expect(readRecentProducts('guest')).toEqual([id(1)]);
  });
});
