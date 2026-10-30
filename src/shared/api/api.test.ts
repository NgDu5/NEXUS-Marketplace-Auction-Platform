import { describe, it, expect, vi, afterEach } from 'vitest';
import { ApiError, api } from './client';
import { ResponseShapeError, expectShape, isRecord, isStringArray } from './guards';
import { pending, retryCommand, runPending } from './pending';

const pendingKeys = (store: Storage) => Array.from({ length: store.length }, (_, n) => store.key(n)).filter((k) => k?.startsWith('nexus.pending.'));

afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); localStorage.clear(); });

describe('API boundary', () => {
  it('surfaces Problem Details code and request id; network failure is "outcome unknown"', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ code: 'PAYMENT_UNKNOWN', detail: 'Chờ đối soát', requestId: 'r-1' }), { status: 409 })));
    await expect(api('/orders')).rejects.toMatchObject({ status: 409, code: 'PAYMENT_UNKNOWN', requestId: 'r-1' });
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const err = await api('/orders').catch((e: unknown) => e) as ApiError;
    expect(err.outcomeUnknown).toBe(true);
  });

  it('retryCommand keeps the same Idempotency-Key across a lost response and clears after confirmation', async () => {
    const fake = vi.fn().mockRejectedValueOnce(new Error('timeout')).mockResolvedValueOnce(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fake);
    await expect(retryCommand('/seller/products/p/adjustments', { delta: 1, reason: 'Fake' })).rejects.toMatchObject({ status: 0 });
    expect(pendingKeys(sessionStorage)).toHaveLength(1);
    await retryCommand('/seller/products/p/adjustments', { delta: 1, reason: 'Fake' });
    const first = fake.mock.calls[0][1].headers['Idempotency-Key'];
    expect(fake.mock.calls[1][1].headers['Idempotency-Key']).toBe(first);
    expect(pendingKeys(sessionStorage)).toHaveLength(0);
  });

  it('FE-06: durable checkout op survives a lost response and replays the same key + payload', async () => {
    const op = { key: 'k-123', url: '/me/checkout', body: { recipientName: 'A', items: ['x'] }, createdAt: '2026-01-01T00:00:00Z' };
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network')));
    await expect(runPending('buyer-1', 'checkout', op)).rejects.toMatchObject({ status: 0 });
    const stored = pending.get<typeof op.body>('buyer-1', 'checkout');
    expect(stored).toEqual(op);
    const ok = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'order-1' }), { status: 201 }));
    vi.stubGlobal('fetch', ok);
    await expect(runPending('buyer-1', 'checkout', stored!)).resolves.toEqual({ id: 'order-1' });
    expect(ok.mock.calls[0][1].headers['Idempotency-Key']).toBe('k-123');
    expect(ok.mock.calls[0][1].body).toBe(JSON.stringify(op.body));
    expect(pending.get('buyer-1', 'checkout')).toBeNull();
  });

  it('durable op is kept on 5xx but cleared on a definitive 4xx rejection', async () => {
    const op = { key: 'k-9', url: '/me/checkout', body: {}, createdAt: 'x' };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 503 })));
    await expect(runPending('u', 'checkout', op)).rejects.toMatchObject({ status: 503 });
    expect(pending.get('u', 'checkout')).not.toBeNull();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ code: 'OUT_OF_STOCK' }), { status: 409 })));
    await expect(runPending('u', 'checkout', op)).rejects.toMatchObject({ status: 409 });
    expect(pending.get('u', 'checkout')).toBeNull();
  });

  it('ignores a corrupted pending slot instead of replaying garbage', () => {
    localStorage.setItem('nexus.pending.u.checkout', JSON.stringify({ key: 1 }));
    expect(pending.get('u', 'checkout')).toBeNull();
    localStorage.setItem('nexus.pending.u.checkout', '{not json');
    expect(pending.get('u', 'checkout')).toBeNull();
  });
});

describe('response shape guards', () => {
  it('accepts the expected shape and rejects anything else loudly', () => {
    const isIdArray = (v: unknown): v is { id: string } => isRecord(v) && typeof v.id === 'string';
    expect(expectShape({ id: 'x' }, isIdArray, 'đơn')).toEqual({ id: 'x' });
    expect(() => expectShape({ id: 1 }, isIdArray, 'đơn')).toThrow(ResponseShapeError);
    expect(isStringArray(['a', 'b'])).toBe(true);
    expect(isStringArray(['a', 1])).toBe(false);
    expect(isRecord([])).toBe(false);
  });
});
