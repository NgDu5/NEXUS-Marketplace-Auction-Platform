export const token = () => { try { return sessionStorage.getItem('nexus.session'); } catch { return null; } };
export const currentSessionId = () => { try { return sessionStorage.getItem('nexus.sessionId'); } catch { return null; } };

export function saveToken(value: string | null, sessionId?: string) {
  try {
    if (value) { sessionStorage.setItem('nexus.session', value); if (sessionId) sessionStorage.setItem('nexus.sessionId', sessionId); }
    else { sessionStorage.removeItem('nexus.session'); sessionStorage.removeItem('nexus.sessionId'); }
  } catch { /* storage blocked: session lives only in memory for this page */ }
  window.dispatchEvent(new Event('nexus-auth'));
}
