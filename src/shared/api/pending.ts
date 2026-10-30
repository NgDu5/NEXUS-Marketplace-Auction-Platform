import { ApiError, command } from './client';

export interface PendingOp<B = unknown> { key: string; url: string; body: B; createdAt: string; note?: string }
const slotName = (user: string, purpose: string) => `nexus.pending.${user}.${purpose}`;
const isPendingOp = (v: unknown): v is PendingOp => {
  const o = v as Record<string, unknown> | null;
  return typeof o === 'object' && o !== null && typeof o.key === 'string' && typeof o.url === 'string' && typeof o.createdAt === 'string' && 'body' in o;
};
export const pending = {
  get<B>(user: string, purpose: string): PendingOp<B> | null {
    try { const raw = localStorage.getItem(slotName(user, purpose)); const parsed: unknown = raw ? JSON.parse(raw) : null; return isPendingOp(parsed) ? parsed as PendingOp<B> : null; } catch { return null; }
  },
  set<B>(user: string, purpose: string, op: PendingOp<B>) { try { localStorage.setItem(slotName(user, purpose), JSON.stringify(op)); } catch { /* storage unavailable: in-memory retry only */ } },
  clear(user: string, purpose: string) { try { localStorage.removeItem(slotName(user, purpose)); } catch { /* ignore */ } },
};

export async function runPending<T>(user: string, purpose: string, op: PendingOp): Promise<T> {
  pending.set(user, purpose, op);
  try {
    const result = await command<T>(op.url, op.body, 'POST', op.key);
    pending.clear(user, purpose);
    return result;
  } catch (e) {
    if (!(e instanceof ApiError) || !(e.outcomeUnknown || e.status >= 500)) pending.clear(user, purpose);
    throw e;
  }
}

export async function retryCommand<T>(url: string, body: unknown): Promise<T> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url + JSON.stringify(body)));
  const slot = 'nexus.pending.' + Array.from(new Uint8Array(bytes), (n) => n.toString(16).padStart(2, '0')).join('');
  const key = sessionStorage.getItem(slot) ?? crypto.randomUUID();
  sessionStorage.setItem(slot, key);
  try {
    const result = await command<T>(url, body, 'POST', key);
    sessionStorage.removeItem(slot);
    return result;
  } catch (e) {
    if (e instanceof ApiError && !e.outcomeUnknown && e.status < 500) sessionStorage.removeItem(slot);
    throw e;
  }
}
