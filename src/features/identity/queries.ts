import { queryOptions } from '@tanstack/react-query';
import {
  fetchAssignableRoles, fetchMySellerApplications, fetchProfile, fetchSellerReviewQueue, fetchUsers,
} from './api';
import { USERS_PAGE_SIZE } from './model';

/**
 * Query keys of the identity feature, from broad to narrow so one invalidation can target a whole family
 * (e.g. every cached user list after a role change). Everything cached here belongs to the signed-in account and is
 * dropped when the session ends or changes (see hooks/useSessionController).
 */
export const identityKeys = {
  all: ['identity'] as const,
  profile: () => [...identityKeys.all, 'profile'] as const,
  users: () => [...identityKeys.all, 'users'] as const,
  usersPage: (filter: string, page: number) => [...identityKeys.users(), { filter, page }] as const,
  assignableRoles: () => [...identityKeys.all, 'assignable-roles'] as const,
  sellerApplications: () => [...identityKeys.all, 'seller-applications'] as const,
  mySellerApplications: () => [...identityKeys.sellerApplications(), 'mine'] as const,
  sellerReviewQueue: () => [...identityKeys.sellerApplications(), 'review-queue'] as const,
};

/** Who the stored token belongs to. Failures surface immediately (no retry) so an expired session is reported at once. */
export const profileQuery = () => queryOptions({
  queryKey: identityKeys.profile(),
  queryFn: ({ signal }) => fetchProfile(signal),
  retry: false,
});

/** Lists that other staff can change are always re-read when a screen opens (stale-while-revalidate). */
export const usersQuery = (filter: string, page: number) => queryOptions({
  queryKey: identityKeys.usersPage(filter, page),
  queryFn: ({ signal }) => fetchUsers({ q: filter, page, size: USERS_PAGE_SIZE }, signal),
  staleTime: 0,
});

export const assignableRolesQuery = () => queryOptions({
  queryKey: identityKeys.assignableRoles(),
  queryFn: ({ signal }) => fetchAssignableRoles(signal),
  staleTime: 0,
});

export const mySellerApplicationsQuery = () => queryOptions({
  queryKey: identityKeys.mySellerApplications(),
  queryFn: ({ signal }) => fetchMySellerApplications(signal),
  staleTime: 0,
});

export const sellerReviewQueueQuery = () => queryOptions({
  queryKey: identityKeys.sellerReviewQueue(),
  queryFn: ({ signal }) => fetchSellerReviewQueue(signal),
  staleTime: 0,
});
