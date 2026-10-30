import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '../../shared/api/client';

export const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000,
  retry: (n, e) => n < 1 && !(e instanceof ApiError && e.status >= 400 && e.status < 500),
} } });
