export class ApiError extends Error {
  constructor(public status: number, message: string, public requestId?: string) { super(message); }
}

// Identity will supply the authentication mechanism. No tokens or credentials are hardcoded here.
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Accept', 'application/json');
  if (init?.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const response = await fetch(`/api/v1${path}`, {
    ...init, credentials: 'omit', signal: init?.signal ?? AbortSignal.timeout(15000), headers,
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => ({})) as { detail?: string };
    throw new ApiError(response.status, problem.detail ?? `HTTP ${response.status}`, response.headers.get('X-Request-ID') ?? undefined);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
