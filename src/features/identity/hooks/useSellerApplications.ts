import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { submitSellerApplication } from '../api';
import { identityKeys, mySellerApplicationsQuery } from '../queries';

/** The signed-in seller's own applications (newest first) and the resubmission of a corrected one. */
export function useSellerApplications(enabled: boolean) {
  const queryClient = useQueryClient();
  const history = useQuery({ ...mySellerApplicationsQuery(), enabled });
  const submit = useMutation({
    mutationFn: submitSellerApplication,
    // A new application changes both this history and what staff see in the review queue.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: identityKeys.sellerApplications() }),
  });
  const failure = submit.error ?? history.error;
  return {
    history: history.data ?? [],
    error: failure ? String(failure) : '',
    busy: submit.isPending,
    submit: submit.mutate,
    reload: () => { void history.refetch(); },
  };
}
