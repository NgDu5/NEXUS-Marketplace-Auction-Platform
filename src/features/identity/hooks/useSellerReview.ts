import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { approveSellerApplication, rejectSellerApplication } from '../api';
import { identityKeys, sellerReviewQueueQuery } from '../queries';

/** Staff review of seller applications: the queue, the typed rejection reasons (form state) and approve/reject. */
export function useSellerReview() {
  const queryClient = useQueryClient();
  const queue = useQuery(sellerReviewQueueQuery());
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const decide = useMutation({
    mutationFn: ({ id, approve, reason }: { id: string; approve: boolean; reason: string }) =>
      approve ? approveSellerApplication(id) : rejectSellerApplication(id, reason),
    // A decision changes the queue, the applicant's own history, and (approval) the account list's seller flag.
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: identityKeys.sellerApplications() }),
      queryClient.invalidateQueries({ queryKey: identityKeys.users() }),
    ]),
  });
  const failure = decide.error ?? queue.error;
  return {
    rows: queue.data ?? [],
    error: failure ? String(failure) : '',
    busy: decide.isPending,
    reasons,
    setReason: (id: string, reason: string) => setReasons({ ...reasons, [id]: reason }),
    decide: (id: string, approve: boolean) => decide.mutate({ id, approve, reason: reasons[id] ?? '' }),
    reload: () => { void queue.refetch(); },
  };
}
