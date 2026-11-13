import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError } from './client';
import { refreshToken, saveToken, token } from './session';

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('access token renewal', () => {
  beforeEach(() => { sessionStorage.clear(); saveToken('access-1', 's1', 'refresh-1'); });
  afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

  it('renews an expired access token once and repeats the request with the new one', async () => {
    const seen: { url: string; auth: string | null }[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      const auth = new Headers(init?.headers).get('Authorization');
      seen.push({ url, auth });
      if (url.endsWith('/auth/refresh')) return json(200, { token: 'access-2', refreshToken: 'refresh-2', sessionId: 's1' });
      return auth === 'Bearer access-2' ? json(200, { ok: true }) : json(401, { code: 'UNAUTHENTICATED', detail: 'x' });
    }));
    await expect(api<{ ok: boolean }>('/me')).resolves.toEqual({ ok: true });
    expect(seen.map((s) => s.url.replace('/api/v1', ''))).toEqual(['/me', '/auth/refresh', '/me']);
    expect(token()).toBe('access-2');
    expect(refreshToken()).toBe('refresh-2');
  });

  it('shares one refresh between requests that expire together', async () => {
    const refreshes = vi.fn();
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      if (url.endsWith('/auth/refresh')) { refreshes(); return json(200, { token: 'access-2', refreshToken: 'refresh-2', sessionId: 's1' }); }
      return new Headers(init?.headers).get('Authorization') === 'Bearer access-2' ? json(200, { ok: true }) : json(401, { code: 'UNAUTHENTICATED', detail: 'x' });
    }));
    await Promise.all([api('/me'), api('/wallet'), api('/orders')]);
    expect(refreshes).toHaveBeenCalledTimes(1);
  });

  it('ends the session when the server refuses the refresh token', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => (url.endsWith('/auth/refresh') ? json(401, { code: 'REFRESH_REUSED', detail: 'x' }) : json(401, { code: 'UNAUTHENTICATED', detail: 'x' }))));
    await expect(api('/me')).rejects.toBeInstanceOf(ApiError);
    expect(token()).toBeNull();
    expect(refreshToken()).toBeNull();
  });

  it('keeps the session when the refresh only failed on the network, and never renews for the auth endpoints themselves', async () => {
    const f = vi.fn(async (url: string) => { if (url.endsWith('/auth/refresh')) throw new Error('offline'); return json(401, { code: 'INVALID_CREDENTIALS', detail: 'x' }); });
    vi.stubGlobal('fetch', f);
    await expect(api('/me')).rejects.toMatchObject({ status: 401 });
    expect(token()).toBe('access-1');
    f.mockClear();
    await expect(api('/auth/login', { method: 'POST', body: '{}' })).rejects.toMatchObject({ status: 401 });
    expect(f).toHaveBeenCalledTimes(1);
  });
});
