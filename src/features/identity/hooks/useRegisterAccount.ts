import { useMutation } from '@tanstack/react-query';
import { register } from '../api';

/** Registration is a one-shot write: nothing is cached and the new account is not signed in. */
export function useRegisterAccount() {
  const mutation = useMutation({ mutationFn: register });
  return {
    submit: mutation.mutate,
    busy: mutation.isPending,
    error: mutation.error ? (mutation.error instanceof Error ? mutation.error.message : 'Không đăng ký được.') : '',
    success: mutation.data?.message ?? '',
  };
}
