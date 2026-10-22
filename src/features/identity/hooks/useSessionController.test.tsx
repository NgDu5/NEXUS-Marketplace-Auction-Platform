import { useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { onSessionUnauthorized, setSessionToken } from '../../../shared/api/sessionToken';
import { api } from '../../../shared/api/client';
import { createTestQueryClient } from '../../../test/renderWithQuery';
import { identityKeys } from '../queries';
import type { Profile } from '../types';
import { SessionContext, useSession, type IdentitySession } from './useSession';
import { useSessionController } from './useSessionController';

const TOKEN_KEY = 'nexus.identity.token';
const profileOf = (id: string): Profile => ({
  id, email: `${id}@identity-tests.invalid`, full_name: id, phone: '0900000000', status: 'ACTIVE', version: 1,
  role: 'ADMIN', seller_approved: false, permissions: ['USER.LIST'],
});
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });

/** The session as the screen sees it, captured after each render so tests can call login/logout and read the error. */
const latest: { current: IdentitySession | null } = { current: null };
const session = () => latest.current!;
function Probe() {
  const value = useSession();
  useEffect(() => { latest.current = value; });
  return <p>{value.profile?.id ?? 'anonymous'}</p>;
}
function Provider({ children }: { children: ReactNode }) {
  const value = useSessionController();
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
function mount() {
  const client = createTestQueryClient();
  render(<QueryClientProvider client={client}><Provider><Probe /></Provider></QueryClientProvider>);
  return client;
}
/** Data still held by the cache (a disabled, never-fetched query holds none). */
const cachedData = (client: QueryClient) => client.getQueryCache().getAll().filter(query => query.state.data !== undefined);
/** Fake server: /me answers for whichever bearer token is sent; every other path is marked per account. */
function serve(accounts: Record<string, string>) {
  const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
    const token = new Headers(init?.headers).get('Authorization')?.replace('Bearer ', '') ?? '';
    const id = accounts[token];
    if (!id) return json({ detail: 'Phiên đã bị thu hồi.', code: 'SESSION_REVOKED' }, 401);
    if (url.endsWith('/auth/login')) return json({ token: `token-${(JSON.parse(String(init?.body)) as { email: string }).email}`, sessionId: 's', expiresAt: 'x', credentialMode: 'OPAQUE_BEARER_SESSION' });
    if (url.endsWith('/auth/logout')) return new Response(null, { status: 204 });
    if (url.endsWith('/me')) return json(profileOf(id));
    return json([{ id: `row-of-${id}` }]);
  });
  vi.stubGlobal('fetch', fetcher);
  return fetcher;
}

beforeEach(() => { localStorage.clear(); setSessionToken(null); });
afterEach(() => { latest.current = null; cleanup(); vi.unstubAllGlobals(); localStorage.clear(); setSessionToken(null); onSessionUnauthorized(undefined); });

describe('session and query-cache isolation', () => {
  it('loads the profile of the stored token as a query', async () => {
    localStorage.setItem(TOKEN_KEY, 'token-a'); serve({ 'token-a': 'account-a' });
    const client = mount();
    expect(await screen.findByText('account-a')).toBeInTheDocument();
    expect(client.getQueryData(identityKeys.profile())).toMatchObject({ id: 'account-a' });
  });

  it('drops every cached account query on logout, even ones the screen no longer observes', async () => {
    localStorage.setItem(TOKEN_KEY, 'token-a'); serve({ 'token-a': 'account-a' });
    const client = mount(); await screen.findByText('account-a');
    await client.fetchQuery({ queryKey: identityKeys.usersPage('', 0), queryFn: () => api('/users') });
    expect(client.getQueryData(identityKeys.usersPage('', 0))).toEqual([{ id: 'row-of-account-a' }]);
    await act(async () => { await session().logout(); });
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(cachedData(client)).toEqual([]);
    expect(await screen.findByText('anonymous')).toBeInTheDocument();
  });

  it('never shows the previous account\'s cached data after another account signs in', async () => {
    localStorage.setItem(TOKEN_KEY, 'token-a'); const fetcher = serve({ 'token-a': 'account-a', 'token-b@identity-tests.invalid': 'account-b' });
    const client = mount(); await screen.findByText('account-a');
    await client.fetchQuery({ queryKey: identityKeys.usersPage('', 0), queryFn: () => api('/users') });
    await act(async () => { await session().login('b@identity-tests.invalid', 'fake-password-for-test'); });
    expect(await screen.findByText('account-b')).toBeInTheDocument();
    expect(client.getQueryData(identityKeys.usersPage('', 0))).toBeUndefined();
    expect(localStorage.getItem(TOKEN_KEY)).toBe('token-b@identity-tests.invalid');
    expect(fetcher.mock.calls.filter(([url]) => String(url).endsWith('/me')).length).toBeGreaterThanOrEqual(2);
  });

  it('ends the session and clears cached data when any request is answered 401', async () => {
    localStorage.setItem(TOKEN_KEY, 'token-a'); const accounts: Record<string, string> = { 'token-a': 'account-a' }; serve(accounts);
    const client = mount(); await screen.findByText('account-a');
    await client.fetchQuery({ queryKey: identityKeys.usersPage('', 0), queryFn: () => api('/users') });
    delete accounts['token-a'];
    await expect(api('/users')).rejects.toMatchObject({ status: 401 });
    await waitFor(() => expect(screen.getByText('anonymous')).toBeInTheDocument());
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(cachedData(client)).toEqual([]);
  });

  it('keeps the reason when the first profile load is rejected', async () => {
    localStorage.setItem(TOKEN_KEY, 'revoked-token'); serve({});
    mount();
    await waitFor(() => expect(session().error).toContain('Phiên đã bị thu hồi.'));
    expect(session().profile).toBeNull(); expect(session().pending).toBe(false);
  });

  it('picks up an account change made in another tab', async () => {
    localStorage.setItem(TOKEN_KEY, 'token-a'); serve({ 'token-a': 'account-a', 'token-c': 'account-c' });
    const client = mount(); await screen.findByText('account-a');
    await client.fetchQuery({ queryKey: identityKeys.usersPage('', 0), queryFn: () => api('/users') });
    localStorage.setItem(TOKEN_KEY, 'token-c');
    act(() => { window.dispatchEvent(new StorageEvent('storage', { key: TOKEN_KEY })); });
    expect(await screen.findByText('account-c')).toBeInTheDocument();
    expect(client.getQueryData(identityKeys.usersPage('', 0))).toBeUndefined();
  });
});
