import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '../../shared/api/client';

/** Retry a failed read once, but never a 4xx answer: the server already gave its final word (and a 401 ends the session). */
const retryOnce = (count: number, error: unknown) => count < 1 && !(error instanceof ApiError && error.status < 500);

export function createQueryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: retryOnce, staleTime: 30_000, refetchOnWindowFocus: false } } });
}
