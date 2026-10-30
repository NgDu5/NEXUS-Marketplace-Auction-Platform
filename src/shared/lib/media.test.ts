import { describe, expect, it } from 'vitest';
import { imageSrc } from './media';

describe('imageSrc', () => {
  it('keeps bundled, uploaded and https images', () => {
    expect(imageSrc('/assets/stitch/bowl.webp')).toBe('/assets/stitch/bowl.webp');
    expect(imageSrc('/api/v1/media/3f2c1c9a-0000-4000-8000-000000000000')).toBe('/api/v1/media/3f2c1c9a-0000-4000-8000-000000000000');
    expect(imageSrc('https://example.com/a.png')).toBe('https://example.com/a.png');
  });
  it('shows the bundled photo for the old demo fixture refs that were frozen into auctions and orders', () => {
    for (const ref of ['demo/mouse.png', 'demo/keyboard.png', 'demo/auction.png', 'demo/last.png', 'demo/receipt.png']) {
      expect(imageSrc(ref)).toMatch(/^\/assets\/stitch\/remote\/[0-9a-f]{16}\.webp$/);
    }
  });
  it('falls back to the placeholder for other refs without a file', () => {
    expect(imageSrc('demo/unknown.png')).toBe('/assets/stitch/artifact.svg');
    expect(imageSrc(null)).toBe('/assets/stitch/artifact.svg');
  });
});
