import { describe, expect, it } from 'vitest';
import { isHighPrice } from './price';
import { byCategoryName } from '../../features/catalog/api';

describe('high price', () => {
  it('reads the amount however it is written', () => {
    expect(isHighPrice('12500000')).toBe(true);
    expect(isHighPrice('12.500.000')).toBe(true);
    expect(isHighPrice('10000000')).toBe(false);
    expect(isHighPrice('')).toBe(false);
    expect(isHighPrice(null)).toBe(false);
  });
});

describe('category order', () => {
  it('is Vietnamese alphabetical, with the leftovers last and "Khác" at the very end', () => {
    const names = ['Khác', 'Đồng hồ', 'Đồ sưu tầm khác', 'Tượng và điêu khắc', 'Gốm nghệ thuật', 'Dệt may và thảm'];
    expect(byCategoryName(names.map((name) => ({ name }))).map((c) => c.name))
      .toEqual(['Dệt may và thảm', 'Đồng hồ', 'Gốm nghệ thuật', 'Tượng và điêu khắc', 'Đồ sưu tầm khác', 'Khác']);
  });
});
