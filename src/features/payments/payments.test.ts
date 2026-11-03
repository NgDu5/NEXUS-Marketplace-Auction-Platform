import { afterEach, describe, expect, it, vi } from 'vitest';
import { startPayment } from './api';

const order = (n: number) => ({ id: 'o-1', payments: Array.from({ length: n }, (_, i) => ({ id: 'p' + i })) }) as never;
const capture = () => {
  const calls: { key: string | null; body: string }[] = [];
  vi.stubGlobal('fetch', vi.fn(async (_url: string, init: RequestInit) => {
    calls.push({ key: new Headers(init.headers).get('Idempotency-Key'), body: String(init.body) });
    return new Response(JSON.stringify({ id: 'x', status: 'PENDING' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }));
  return calls;
};
afterEach(() => vi.unstubAllGlobals());

describe('R04 payment idempotency keys (the server binds a key to its method)', () => {
  it('retrying the SAME request (same order, same method, same attempt) reuses the same key and body', async () => {
    const calls = capture();
    await startPayment(order(0), 'VNPAY');
    await startPayment(order(0), 'VNPAY');
    expect(calls[0]).toEqual(calls[1]);
    expect(calls[0].body).toBe('{"method":"VNPAY"}');
  });
  it('another method or the next attempt is a different intent with its own key (never one key for two methods)', async () => {
    const calls = capture();
    await startPayment(order(0), 'VNPAY');
    await startPayment(order(0), 'WALLET');
    await startPayment(order(1), 'WALLET');
    expect(new Set(calls.map((c) => c.key)).size).toBe(3);
    expect(calls[1].key).toContain('WALLET');
    expect(calls[0].key).toContain('VNPAY');
  });
});
