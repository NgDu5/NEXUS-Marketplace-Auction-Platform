import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError } from './client';
import { onSessionUnauthorized, setSessionToken } from './sessionToken';

afterEach(() => { vi.unstubAllGlobals(); setSessionToken(null); onSessionUnauthorized(undefined); });
describe('identity API transport', () => {
  it('sends a bearer token supplied by the session adapter', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('{"id":"u"}', { status: 200 }));
    vi.stubGlobal('fetch', fetcher); setSessionToken('fake-test-token');
    expect(await api('/me')).toEqual({ id: 'u' });
    const [url, options] = fetcher.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/v1/me');
    expect(new Headers(options.headers).get('Authorization')).toBe('Bearer fake-test-token');
    expect(options.credentials).toBe('omit');
  });
  it('reports session expiry once a token-backed request receives 401', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"code":"SESSION_REVOKED","detail":"Expired"}', { status: 401 })));
    const expired = vi.fn(); onSessionUnauthorized(expired); setSessionToken('fake-token');
    await expect(api('/me')).rejects.toMatchObject({ status: 401, code: 'SESSION_REVOKED' });
    expect(expired).toHaveBeenCalledOnce();
  });
  it('handles an empty success and a non-JSON failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response('gateway unavailable', { status: 503 })));
    expect(await api('/auth/logout')).toBeUndefined();
    await expect(api('/me')).rejects.toBeInstanceOf(ApiError);
  });
});
