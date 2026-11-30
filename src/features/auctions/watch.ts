import { queryOptions } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';
import type { AuctionStatus } from './types';

interface WatchState {
  following: boolean;
  remind: boolean;
}

interface WatchedAuction {
  id: string;
  title: string;
  status: AuctionStatus;
  starts_at: string;
  ends_at: string;
  remind: boolean;
}

const path = '/me/auction-watch';
export const watchKeys = {
  all: ['auction-watch'] as const,
  detail: (id: string) => ['auction-watch', 'detail', id] as const,
  list: (page: number) => ['auction-watch', 'list', page] as const,
};

export const watchQuery = (id: string, enabled: boolean) => queryOptions({
  queryKey: watchKeys.detail(id),
  queryFn: () => api<WatchState>(path + '/' + id),
  enabled,
});

export const watchedAuctionsQuery = (page: number) => queryOptions({
  queryKey: watchKeys.list(page),
  queryFn: () => api<WatchedAuction[]>(path + '?page=' + page),
});

export const followAuction = (id: string, remind: boolean) => command<WatchState>(path + '/' + id, { remind }, 'PUT');
export const unfollowAuction = (id: string) => command<WatchState>(path + '/' + id, undefined, 'DELETE');
