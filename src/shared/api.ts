import { accessToken } from './auth';

export class ApiError extends Error {
  constructor(public status: number, message: string, public requestId?: string) { super(message); }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const token = await accessToken();
  const response = await fetch(`/api/v1${path}`, {
    ...init, credentials: 'omit', signal: init?.signal ?? AbortSignal.timeout(15000),
    headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init?.headers },
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => ({})) as { detail?: string };
    throw new ApiError(response.status, problem.detail ?? `HTTP ${response.status}`, response.headers.get('X-Request-ID') ?? undefined);
  }
  return response.json() as Promise<T>;
}
