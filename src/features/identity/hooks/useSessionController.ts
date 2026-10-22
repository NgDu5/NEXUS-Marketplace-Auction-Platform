import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../../../shared/api/client';
import { onSessionUnauthorized, setSessionToken } from '../../../shared/api/sessionToken';
import { fetchProfile, login as loginRequest, logout as logoutRequest } from '../api';
import { profileQuery } from '../queries';
import type { IdentitySession } from './useSession';

const KEY = 'nexus.identity.token';
const readToken = () => localStorage.getItem(KEY);

/**
 * The session state behind SessionProvider: the bearer token (persisted in localStorage, handed to the HTTP transport), the signed-in
 * profile (a TanStack query) and login/logout/refresh. Whenever the account changes or ends (login, logout, 401, another tab) every
 * cached query is cancelled and dropped, so one account's data can never show up under another.
 */
export function useSessionController(): IdentitySession {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(() => { const stored = readToken(); setSessionToken(stored); return stored; });
  const current = useRef(token);
  useEffect(() => { current.current = token; }, [token]);
  const [error, setError] = useState('');
  const firstLoad = useRef(true);
  // The profile query, plus the visible reason when it fails. The reason outlives the query on purpose: a 401 on the first load drops the
  // cache, and the signed-out screen still tells the user why (the first failure is shown as text of the error, later ones as its message).
  const profileOptions = useMemo(() => ({
    ...profileQuery(),
    queryFn: async ({ signal }: { signal: AbortSignal }) => {
      try { const profile = await fetchProfile(signal); firstLoad.current = false; setError(''); return profile; }
      catch (e) {
        // A cancelled request says nothing; a 401 is a real answer even though the unauthorized handler has already cancelled the query.
        if (!signal.aborted || e instanceof ApiError) { setError(firstLoad.current ? String(e) : e instanceof Error ? e.message : String(e)); firstLoad.current = false; }
        throw e;
      }
    },
  }), []);
  const profileResult = useQuery({ ...profileOptions, enabled: token !== null });

  const dropCachedData = useCallback(() => { void queryClient.cancelQueries(); queryClient.removeQueries(); }, [queryClient]);
  const clear = useCallback(() => {
    localStorage.removeItem(KEY); setSessionToken(null); dropCachedData(); setToken(null);
  }, [dropCachedData]);
  const load = useCallback(() => queryClient.fetchQuery({ ...profileOptions, staleTime: 0 }), [queryClient, profileOptions]);

  const refresh = useCallback(async () => {
    const stored = readToken(); setSessionToken(stored);
    if (stored !== current.current) { dropCachedData(); setToken(stored); }
    if (stored) await load().catch(() => undefined);
  }, [dropCachedData, load]);

  useEffect(() => {
    onSessionUnauthorized(clear);
    const storage = (event: StorageEvent) => { if (event.key === KEY) void refresh(); };
    const focus = () => { if (readToken()) void refresh(); };
    window.addEventListener('storage', storage); window.addEventListener('focus', focus);
    return () => { onSessionUnauthorized(undefined); window.removeEventListener('storage', storage); window.removeEventListener('focus', focus); };
  }, [clear, refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginRequest(email, password);
    dropCachedData();
    localStorage.setItem(KEY, result.token); setSessionToken(result.token); setToken(result.token);
    try { await load(); } catch (e) { clear(); throw e; }
  }, [clear, dropCachedData, load]);

  const logout = useCallback(async () => { try { await logoutRequest(); } finally { clear(); } }, [clear]);

  return {
    profile: token !== null ? profileResult.data ?? null : null,
    pending: token !== null && profileResult.isPending,
    error, refresh, login, logout,
  };
}
