import { describe, expect, it } from 'vitest';

// The runtime screens must not call VNPAY sandbox collection, top-ups or refunds a simulation. Shipping, Seller payout (PayoutSimulator, DEMO) and the notices about old SIMULATED history stay as they are;
// the generated Stitch reference screens are not runtime code.
const sources = import.meta.glob(['/src/features/**/*.{ts,tsx}', '/src/shared/**/*.{ts,tsx}', '/src/app/**/*.{ts,tsx}', '!/src/**/*.test.*'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
// Wallet rendering tests verify the simulator-only copy in these components by provider mode.
const MODE_AWARE_TOPUP = new Set(['/src/features/wallet/components/TopupList.tsx', '/src/features/wallet/components/TopupPanel.tsx']);

const FALSE_CLAIMS: [string, RegExp][] = [
  ['payment described as a simulation', /thanh toán mô phỏng/i],
  ['payment and shipping described together as a simulation', /thanh toán (&|và) vận chuyển mô phỏng/i],
  ['simulated verified payment', /thanh toán mô phỏng đã xác minh/i],
  ['top-up described as a simulation', /nạp ví \(mô phỏng\)|tạo yêu cầu nạp \(mô phỏng\)|nạp mô phỏng/i],
  ['VNPAY described as a simulation', /VNPAY \(mô phỏng\)|VNPAY mô phỏng/i],
  ['refund described as a simulation', /hoàn tiền[^.<{}]{0,80}(là )?mô phỏng|hoàn tiền \(mô phỏng\)/i],
  ['Support confirming a payment or top-up', /Support xác nhận|nhân viên Hỗ trợ xác nhận|simulator ký/i],
];

describe('runtime copy: VNPAY sandbox is not a simulation', () => {
  it('scans the runtime sources', () => { expect(Object.keys(sources).length).toBeGreaterThan(50); });
  it.each(FALSE_CLAIMS)('no runtime screen has a "%s" claim', (label, pattern) => {
    const hits = Object.entries(sources)
      .filter(([file]) => label !== 'top-up described as a simulation' || !MODE_AWARE_TOPUP.has(file))
      .filter(([, text]) => pattern.test(text)).map(([file]) => file);
    expect(hits).toEqual([]);
  });
});
