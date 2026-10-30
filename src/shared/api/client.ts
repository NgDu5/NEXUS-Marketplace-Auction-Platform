import { plainLegacyNames } from '../lib/legacyWording';
import { token } from './session';

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public requestId?: string) { super(message); }
  get outcomeUnknown() { return this.status === 0; }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/v1${path}`, {
      ...init, credentials: 'omit', signal: init.signal ?? AbortSignal.timeout(15000),
      headers: { Accept: 'application/json', ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(token() ? { Authorization: `Bearer ${token()}` } : {}), ...init.headers },
    });
  } catch {
    throw new ApiError(0, 'NETWORK_UNKNOWN', 'Mất kết nối hoặc hết thời gian chờ phản hồi. Kết quả chưa xác định — hãy kiểm tra lại trước khi thao tác mới.');
  }
  if (!response.ok) {
    const p = await response.json().catch(() => ({})) as { detail?: string; code?: string; requestId?: string };
    throw new ApiError(response.status, p.code ?? 'HTTP_ERROR', p.detail ?? 'Không thể kết nối dịch vụ.', p.requestId);
  }
  return plainLegacyNames(await response.json()) as T;
}

export const command = <T>(url: string, body?: unknown, method = 'POST', key?: string) =>
  api<T>(url, { method, ...(body !== undefined ? { body: JSON.stringify(body) } : {}), ...(key ? { headers: { 'Idempotency-Key': key } } : {}) });

export async function upload<T>(path: string, file: File): Promise<T> {
  const form = new FormData();
  form.append('file', file);
  let response: Response;
  try {
    response = await fetch(`/api/v1${path}`, { method: 'POST', body: form, credentials: 'omit', signal: AbortSignal.timeout(30000), headers: { Accept: 'application/json', ...(token() ? { Authorization: `Bearer ${token()}` } : {}) } });
  } catch {
    throw new ApiError(0, 'NETWORK_UNKNOWN', 'Mất kết nối hoặc hết thời gian chờ phản hồi. Hãy thử tải lại tệp.');
  }
  if (!response.ok) {
    const p = await response.json().catch(() => ({})) as { detail?: string; code?: string; requestId?: string };
    throw new ApiError(response.status, p.code ?? 'HTTP_ERROR', p.detail ?? 'Không thể tải tệp lên.', p.requestId);
  }
  return plainLegacyNames(await response.json()) as T;
}
