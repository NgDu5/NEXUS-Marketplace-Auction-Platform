import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { api, command } from '../../../shared/api/client';
import type { Shop } from '../types';

export function useFollowedShops() {
  const { signed, me, pending, can } = useSession();
  const client = useQueryClient();
  const available = !!me && can('CART.MANAGE');
  const key = ['followed-shops', me?.id] as const;
  const list = useQuery({
    queryKey: key,
    queryFn: () => api<Shop[]>('/shop-follows'),
    enabled: available,
  });
  const toggle = useMutation({
    mutationFn: ({ id, following }: { id: string; following: boolean }) =>
      command<Shop[]>('/shop-follows/' + id, undefined, following ? 'DELETE' : 'PUT'),
    onSuccess: (shops) => client.setQueryData(key, shops),
    onError: () => { void client.invalidateQueries({ queryKey: key }); },
  });
  return { signed, me, pending, available, list, toggle };
}

export type ShopFollows = ReturnType<typeof useFollowedShops>;
