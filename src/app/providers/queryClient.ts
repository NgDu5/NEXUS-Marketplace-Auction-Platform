import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '../../shared/api/client';

export const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000,
  // A page always asks again when it is opened: another page (a dashboard) may have loaded the same list moments ago, before something new arrived.
  refetchOnMount: 'always',
  retry: (n, e) => n < 1 && !(e instanceof ApiError && e.status >= 400 && e.status < 500),
} } });
