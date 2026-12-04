export const token = () => { try { return sessionStorage.getItem('nexus.session'); } catch { return null; } };
export const refreshToken = () => { try { return sessionStorage.getItem('nexus.refresh'); } catch { return null; } };
export const currentSessionId = () => { try { return sessionStorage.getItem('nexus.sessionId'); } catch { return null; } };

/** Keeps the access token (sent with every request) and the single-use refresh token of this tab; null forgets both. */
export function saveToken(value: string | null, sessionId?: string, refresh?: string | null) {
  try {
    if (value) {
      sessionStorage.setItem('nexus.session', value);
      if (sessionId) sessionStorage.setItem('nexus.sessionId', sessionId);
      if (refresh) sessionStorage.setItem('nexus.refresh', refresh);
    } else { sessionStorage.removeItem('nexus.session'); sessionStorage.removeItem('nexus.sessionId'); sessionStorage.removeItem('nexus.refresh'); }
  } catch { /* storage blocked: session lives only in memory for this page */ }
  window.dispatchEvent(new Event('nexus-auth'));
}
