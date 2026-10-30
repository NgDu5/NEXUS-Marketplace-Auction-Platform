import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';

export function useAction(refresh: readonly QueryKey[]) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (work: () => Promise<unknown>) => work(),
    onSettled: () => Promise.all(refresh.map((queryKey) => client.invalidateQueries({ queryKey }))),
  });
}
