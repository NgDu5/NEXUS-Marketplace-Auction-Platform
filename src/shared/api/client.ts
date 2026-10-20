import { getSessionToken, notifySessionUnauthorized } from './sessionToken';

export class ApiError extends Error {
  constructor(public status: number, message: string, public requestId?: string, public code?: string) { super(message); }
}

/** HTTP-only transport. Callers provide typed bodies/responses and cancel stale requests when needed. */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Accept', 'application/json');
  const token = getSessionToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init?.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const response = await fetch(`/api/v1${path}`, {
    ...init, credentials: 'omit', signal: init?.signal ?? AbortSignal.timeout(15000), headers,
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => ({})) as { detail?: string; code?: string; requestId?: string };
    if (response.status === 401 && token) notifySessionUnauthorized();
    throw new ApiError(response.status, problem.detail ?? `HTTP ${response.status}`,
      response.headers.get('X-Request-ID') ?? problem.requestId, problem.code);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
