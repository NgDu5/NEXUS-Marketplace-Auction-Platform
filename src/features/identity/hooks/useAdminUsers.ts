import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { assignRole } from '../api';
import { ASSIGNABLE_ROLES, errorMessage } from '../model';
import { assignableRolesQuery, identityKeys, usersQuery } from '../queries';
import type { AccountRow, Role } from '../types';
import { useSession } from './useSession';

export interface RoleChange { user: AccountRow; role: string }

/**
 * Orchestration of the account administration screen: the paged/searched user list and the assignable roles (TanStack queries),
 * the role-change confirmation and save. Search text, page, drafts and the confirmation are local screen state.
 */
export function useAdminUsers() {
  const { profile } = useSession();
  const queryClient = useQueryClient();
  const editable = profile?.permissions.includes('USER.ASSIGN_ROLE') ?? false;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [message, setMessage] = useState('');
  const [draftState, setDraftState] = useState<{ stamp: number; values: Record<string, string> }>({ stamp: 0, values: {} });
  const [pending, setPending] = useState<(RoleChange & { key: string; stamp: number }) | null>(null);
  const assign = useMutation({ mutationFn: ({ id, role }: { id: string; role: Role }) => assignRole(id, role) });

  const list = useQuery(usersQuery(filter, page));
  const roles = useQuery({ ...assignableRolesQuery(), enabled: editable });

  // Drafts and the confirmation belong to one load of the list (`dataUpdatedAt`) of one filter/page: both lapse as soon as the list is
  // loaded again, so a confirmation never outlives the row data it was asked about.
  const drafts = draftState.stamp === list.dataUpdatedAt ? draftState.values : {};
  const confirmation = pending && pending.key === `${filter}|${page}` && pending.stamp === list.dataUpdatedAt ? pending : null;
  const error = actionError || (list.error ? errorMessage(list.error) : '') || (roles.error ? errorMessage(roles.error) : '');

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setActionError(''); setMessage('');
    if (filter === query.trim() && page === 0) void queryClient.resetQueries({ queryKey: identityKeys.usersPage(filter, page) });
    else { setFilter(query.trim()); setPage(0); }
  };

  const draftRole = (row: AccountRow) => drafts[row.id] ?? (row.role === 'SELLER' ? '' : row.role);
  const chooseRole = (row: AccountRow, role: string) => {
    setDraftState({ stamp: list.dataUpdatedAt, values: { ...drafts, [row.id]: role } }); setPending(null);
  };
  const askConfirmation = (row: AccountRow) => { setPending({ user: row, role: draftRole(row), key: `${filter}|${page}`, stamp: list.dataUpdatedAt }); setActionError(''); };

  const save = async () => {
    if (!confirmation) return;
    const change = confirmation;
    setBusy(true); setActionError(''); setMessage('');
    try {
      await assign.mutateAsync({ id: change.user.id, role: change.role as Role });
      setPending(null);
      setMessage(`Đã đổi vai trò của ${change.user.email}. Các phiên đăng nhập cũ đã bị thu hồi.`);
      await queryClient.invalidateQueries({ queryKey: identityKeys.users() });
    } catch (e) { setActionError(errorMessage(e)); }
    finally { setBusy(false); }
  };

  return {
    profile, editable, query, setQuery, page, goToPage: setPage,
    rows: list.data ?? [], loading: list.isPending,
    roles: (roles.data ?? []).filter(role => ASSIGNABLE_ROLES.includes(role.code)),
    rolesReady: (roles.data ?? []).length > 0,
    busy, error, message, search, draftRole, chooseRole, askConfirmation,
    confirmation, cancelConfirmation: () => setPending(null), save,
  };
}
