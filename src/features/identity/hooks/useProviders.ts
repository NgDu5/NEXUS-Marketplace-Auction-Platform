import { useQuery } from '@tanstack/react-query';
import { providersQuery } from '../api';

/** What the server offers at sign-in. Any failure means "nothing extra": the plain e-mail form always works. */
export function useProviders() {
  const query = useQuery(providersQuery());
  const google = query.data?.google;
  return { googleClientId: google?.enabled && google.clientId ? google.clientId : null, pending: query.isPending };
}
