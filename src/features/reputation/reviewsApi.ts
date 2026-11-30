import { queryOptions } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';

export interface PublicReview {
  id: string;
  reviewer: string;
  rating: number;
  comment: string;
  created_at: string;
  edited_at: string | null;
  seller_reply: string | null;
  seller_replied_at: string | null;
}

export interface ReviewFeed {
  count: number;
  average: number;
  reviews: PublicReview[];
}

export interface OrderReview {
  product_id: string | null;
  review: PublicReview;
  hidden: boolean;
  editable: boolean;
  reply_allowed: boolean;
}

export interface OrderReviews {
  can_review: boolean;
  review_until: string | null;
  reviews: OrderReview[];
}

export interface ModerationReview {
  order_id: string;
  order_number: string;
  shop_name: string;
  product_title: string | null;
  review: PublicReview;
  hidden_at: string | null;
  hidden_reason: string | null;
}

interface ModerationPage {
  reviews: ModerationReview[];
  has_next: boolean;
}

export interface ReviewInput {
  rating: number;
  comment: string;
}

export const REVIEW_PAGE_SIZE = 12;
export const publicReviewKey = (target: 'products' | 'shops', id: string) => ['public-reviews', target, id] as const;
export const moderationKey = ['review-moderation'] as const;
const orderPath = (id: string) => '/orders/' + id + '/reviews';

export const publicReviewQuery = (target: 'products' | 'shops', id: string, page: number) => queryOptions({
  queryKey: [...publicReviewKey(target, id), page],
  queryFn: () => api<ReviewFeed>('/' + target + '/' + id + '/reviews?page=' + page),
});

export const orderReviewsQuery = (id: string, actor?: string) => queryOptions({
  queryKey: ['order-reviews', actor, id],
  queryFn: () => api<OrderReviews>(orderPath(id)),
});

export const submitReview = (id: string, product: string | null, body: ReviewInput) =>
  command<OrderReviews>(orderPath(id) + (product ? '?productId=' + encodeURIComponent(product) : ''), body);
export const editReview = (id: string, review: string, body: ReviewInput) =>
  command<OrderReviews>(orderPath(id) + '/' + review, body, 'PATCH');
export const replyToReview = (id: string, review: string, reply: string) =>
  command<OrderReviews>(orderPath(id) + '/' + review + '/reply', { reply });
export const hideReview = (id: string, reason: string) =>
  command<{ hidden: boolean }>('/operations/review-moderation/' + id + '/hide', { reason });

export const moderationQuery = (q: string, hidden: boolean, page: number) => queryOptions({
  queryKey: [...moderationKey, q, hidden, page],
  queryFn: () => api<ModerationPage>('/operations/review-moderation?' + new URLSearchParams({ q, hidden: String(hidden), page: String(page) })),
});
