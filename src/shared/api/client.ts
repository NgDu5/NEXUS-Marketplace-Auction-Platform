import { plainLegacyNames } from '../lib/legacyWording';
import { plainSystemText } from '../lib/systemText';
import { refreshToken, saveToken, token } from './session';

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public requestId?: string) { super(message); }
  get outcomeUnknown() { return this.status === 0; }
}


let renewing: Promise<boolean> | null = null;

/** Swaps the single-use refresh token for a new pair. One call at a time, so parallel requests that all hit an expired token share it. A refused refresh ends the session; a network error does not. */
async function renewSession(): Promise<boolean> {
  if (renewing) return renewing;
  const refresh = refreshToken();
  if (!refresh) return false;
  const run = (async () => {
    try {
      const r = await fetch('/api/v1/auth/refresh', { method: 'POST', credentials: 'omit', signal: AbortSignal.timeout(10000), headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken: refresh }) });
      if (r.status === 401) { saveToken(null); return false; }
      if (!r.ok) return false;
      const s = await r.json() as { token?: string; refreshToken?: string; sessionId?: string };
      if (!s.token || !s.refreshToken) return false;
      saveToken(s.token, s.sessionId, s.refreshToken);
      return true;
    } catch { return false; }
  })();
  renewing = run;
  try { return await run; } finally { if (renewing === run) renewing = null; }
}

/** Sends a request; when the server says the access token ran out (401) and a refresh token exists, renews the session once and sends it again. */
async function sendRenewing(path: string, send: () => Promise<Response>): Promise<Response> {
  const used = token();
  const response = await send();
  if (response.status !== 401 || path.startsWith('/auth/') || !used) return response;
  // another request may have renewed the session while this one was in flight: then just send it again with the new token
  if (token() !== used) return token() ? send() : response;
  return (await renewSession()) ? send() : response;
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await sendRenewing(path, () => fetch(`/api/v1${path}`, {
      ...init, credentials: 'omit', signal: init.signal ?? AbortSignal.timeout(15000),
      headers: { Accept: 'application/json', ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(token() ? { Authorization: `Bearer ${token()}` } : {}), ...init.headers },
    }));
  } catch {
    throw new ApiError(0, 'NETWORK_UNKNOWN', 'Mất kết nối hoặc hết thời gian chờ phản hồi. Kết quả chưa xác định — hãy kiểm tra lại trước khi thao tác mới.');
  }
  if (!response.ok) {
    const p = await response.json().catch(() => ({})) as { detail?: string; code?: string; requestId?: string };
    throw new ApiError(response.status, p.code ?? 'HTTP_ERROR', p.detail ?? 'Không thể kết nối dịch vụ.', p.requestId);
  }
  return plainSystemText(plainLegacyNames(await response.json())) as T;
}

/** Downloads a file the server makes on request (a report): the same sign-in and renewal as any other call, answered as a file instead of JSON. The name comes from the server's Content-Disposition. */
export async function download(path: string): Promise<{ blob: Blob; filename: string }> {
  let response: Response;
  try {
    response = await sendRenewing(path, () => fetch(`/api/v1${path}`, { credentials: 'omit', signal: AbortSignal.timeout(60000), headers: { ...(token() ? { Authorization: `Bearer ${token()}` } : {}) } }));
  } catch {
    throw new ApiError(0, 'NETWORK_UNKNOWN', 'Mất kết nối hoặc hết thời gian chờ phản hồi. Hãy thử tải lại.');
  }
  if (!response.ok) {
    const p = await response.json().catch(() => ({})) as { detail?: string; code?: string; requestId?: string };
    throw new ApiError(response.status, p.code ?? 'HTTP_ERROR', p.detail ?? 'Không thể tải tệp.', p.requestId);
  }
  const named = /filename="?([^";]+)"?/.exec(response.headers.get('Content-Disposition') ?? '');
  return { blob: await response.blob(), filename: named?.[1] ?? 'bao-cao.csv' };
}

export const command = <T>(url: string, body?: unknown, method = 'POST', key?: string) =>
  api<T>(url, { method, ...(body !== undefined ? { body: JSON.stringify(body) } : {}), ...(key ? { headers: { 'Idempotency-Key': key } } : {}) });

export async function privateImage(path: string): Promise<Blob> {
  let response: Response;
  try {
    response = await sendRenewing(path, () => fetch(`/api/v1${path}`, {
      credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(15000),
      headers: token() ? { Authorization: 'Bearer ' + token() } : {},
    }));
  } catch {
    throw new ApiError(0, 'NETWORK_UNKNOWN', 'Mất kết nối khi tải ảnh tài liệu.');
  }
  if (!response.ok) throw new ApiError(response.status, 'HTTP_ERROR', 'Không thể mở ảnh tài liệu.');
  return response.blob();
}

export async function upload<T>(path: string, file: File): Promise<T> {
  const form = new FormData();
  form.append('file', file);
  let response: Response;
  try {
    response = await sendRenewing(path, () => fetch(`/api/v1${path}`, { method: 'POST', body: form, credentials: 'omit', signal: AbortSignal.timeout(30000), headers: { Accept: 'application/json', ...(token() ? { Authorization: `Bearer ${token()}` } : {}) } }));
  } catch {
    throw new ApiError(0, 'NETWORK_UNKNOWN', 'Mất kết nối hoặc hết thời gian chờ phản hồi. Hãy thử tải lại tệp.');
  }
  if (!response.ok) {
    const p = await response.json().catch(() => ({})) as { detail?: string; code?: string; requestId?: string };
    throw new ApiError(response.status, p.code ?? 'HTTP_ERROR', p.detail ?? 'Không thể tải tệp lên.', p.requestId);
  }
  return plainSystemText(plainLegacyNames(await response.json())) as T;
}
