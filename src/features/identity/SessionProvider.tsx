import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { api } from '../../shared/api/client';
import { onSessionUnauthorized, setSessionToken } from '../../shared/api/sessionToken';
import { SessionContext } from './sessionContext';
import type { LoginResult, Profile } from './types';

const KEY = 'nexus.identity.token';
export function SessionProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [pending, setPending] = useState(() => Boolean(localStorage.getItem(KEY)));
  const [error, setError] = useState('');
  const clear = useCallback(() => { localStorage.removeItem(KEY); setSessionToken(null); setProfile(null); }, []);
  const refresh = useCallback(async () => {
    const token = localStorage.getItem(KEY); setSessionToken(token);
    try { const current = token ? await api<Profile>('/me') : await Promise.resolve(null); setProfile(current); setError(''); }
    catch (e) { setError(e instanceof Error ? e.message : 'KhÃ´ng táº£i Ä‘Æ°á»£c tÃ i khoáº£n.'); }
    finally { setPending(false); }
  }, []);
  useEffect(() => {
    onSessionUnauthorized(clear);
    const controller = new AbortController();
    const initialToken = localStorage.getItem(KEY); setSessionToken(initialToken);
    if (initialToken) {
      api<Profile>('/me', { signal: controller.signal })
        .then(current => { setProfile(current); setError(''); })
        .catch(e => { if (!controller.signal.aborted) setError(String(e)); })
        .finally(() => { if (!controller.signal.aborted) setPending(false); });
    }
    const storage = (event: StorageEvent) => { if (event.key === KEY) void refresh(); };
    const focus = () => { if (localStorage.getItem(KEY)) void refresh(); };
    window.addEventListener('storage', storage); window.addEventListener('focus', focus);
    return () => { controller.abort(); onSessionUnauthorized(undefined); window.removeEventListener('storage', storage); window.removeEventListener('focus', focus); };
  }, [clear, refresh]);
  const login = async (email: string, password: string) => {
    const result = await api<LoginResult>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    localStorage.setItem(KEY, result.token); setSessionToken(result.token);
    try { setProfile(await api<Profile>('/me')); setError(''); }
    catch (e) { clear(); throw e; }
  };
  const logout = async () => { try { await api('/auth/logout', { method: 'POST' }); } finally { clear(); } };
  return <SessionContext.Provider value={{ profile, pending, error, refresh, login, logout }}>{children}</SessionContext.Provider>;
}
