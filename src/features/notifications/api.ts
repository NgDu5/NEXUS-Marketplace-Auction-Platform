import { queryOptions } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';

export interface NotificationItem { id: string; kind: string; entity_type: string | null; entity_id: string | null; title: string; body: string; created_at: string; read_at: string | null }

/** A line of the running banner: what the platform has announced to everyone. */
export interface Announcement { id: string; kind: string; message: string; created_at: string; expires_at: string }
export const announcementsQuery = () => queryOptions({ queryKey: ['announcements'] as const, queryFn: () => api<Announcement[]>('/announcements'), refetchInterval: 60_000, staleTime: 30_000 });

export const notificationKeys = { all: ['notifications'] as const, unread: ['notifications', 'unread'] as const };

export const unreadCountQuery = (enabled: boolean) => queryOptions({ queryKey: notificationKeys.unread, queryFn: () => api<{ unread: number }>('/me/notifications/unread-count'), enabled, refetchInterval: 30000 });
export const inboxQuery = (unreadOnly: boolean, page: number) => queryOptions({
  queryKey: [...notificationKeys.all, 'inbox', unreadOnly, page], queryFn: () => api<NotificationItem[]>(`/me/notifications?unread=${unreadOnly}&page=${page}&size=${INBOX_PAGE}`),
});
export const INBOX_PAGE = 20;
export const markRead = (id: string) => command<NotificationItem>('/me/notifications/' + id + '/read');
export const markAllRead = () => command<{ updated: number }>('/me/notifications/read-all');

export function targetOf(n: Pick<NotificationItem, 'kind' | 'entity_type' | 'entity_id'>): string | null {
  if (!n.entity_id) return null;
  switch (n.entity_type) {
    case 'ORDER': return 'orders/' + n.entity_id;
    case 'AUCTION': return 'auctions/' + n.entity_id;
    case 'PRODUCT': return n.kind === 'SAVED_SEARCH_MATCH' ? 'products/' + n.entity_id : null;
    case 'CONVERSATION': return n.kind === 'CHAT_MESSAGE' || n.kind === 'CHAT_CLOSED' ? 'messages/' + n.entity_id : null;
    case 'SELLER_APPLICATION': return 'seller-application';
    case 'CASE': return ['CASE_COMPLAINT', 'CASE_CANCEL_REQUEST', 'RETURN_SHIPPED'].includes(n.kind) ? 'seller/cases' : ['CASE_SELLER_RESPONDED', 'RETURN_RECEIVED'].includes(n.kind) ? 'operations/cases' : 'orders';
    default: return null;
  }
}
