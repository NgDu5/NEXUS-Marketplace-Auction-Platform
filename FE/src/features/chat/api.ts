import { queryOptions } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';
import { liveAware } from '../../shared/live/live';
import type { DeliveryStatus, OrderStatus } from '../orders/types';

export interface ChatSummary { id: string; kind: 'SUPPORT' | 'ORDER' | 'SHOP'; subject: string; status: 'OPEN' | 'CLOSED'; order_id: string | null; order_number: string | null; with: string; last_message: string; last_message_at: string; unread: number; assigned: boolean; mine: boolean; topic?: SupportTopic | null }
/** What a support customer writes about, worked out by the platform's own rules (nothing they write leaves the system). A label to find conversations by. */
export type SupportTopic = 'DELIVERY' | 'REFUND' | 'PAYMENT' | 'AUCTION' | 'ACCOUNT' | 'PRODUCT' | 'COUPON' | 'OTHER';
export const SUPPORT_TOPIC: Record<SupportTopic, string> = { DELIVERY: 'Giao hàng', REFUND: 'Hoàn tiền, hủy và khiếu nại', PAYMENT: 'Thanh toán và ví', AUCTION: 'Đấu giá', ACCOUNT: 'Tài khoản', PRODUCT: 'Sản phẩm và giấy tờ', COUPON: 'Mã giảm giá', OTHER: 'Khác' };
export interface ChatMessage { id: string; sender_role: 'BUYER' | 'SELLER' | 'CUSTOMER' | 'STAFF'; sender_name: string; mine: boolean; body: string; masked: boolean; created_at: string; order_id?: string | null; order_number?: string | null; case_id?: string | null; topic?: string | null }
export interface ChatDetail { header: ChatSummary; messages: ChatMessage[]; can_reply: boolean; can_close: boolean; can_claim: boolean; assignee_name: string | null; notice: string | null }
export interface AssistantOrder { id: string; order_number: string; status: OrderStatus; delivery_status: DeliveryStatus | null }
export interface AssistantCitation { id: string; topicId: string; title: string; excerpt: string }
export interface AssistantAnswer { kind: 'GEMINI' | 'FAQ' | 'ORDER' | 'HANDOFF'; citations: AssistantCitation[] }

export const chatKeys = { all: ['chat'] as const, inbox: ['chat', 'inbox'] as const, queue: ['chat', 'queue'] as const, detail: (id: string) => ['chat', 'detail', id] as const, support: (account: string) => ['chat', 'support', account] as const };

export const inboxQuery = () => queryOptions({ queryKey: chatKeys.inbox, queryFn: () => api<ChatSummary[]>('/conversations'), refetchInterval: liveAware(60000, 15000) });
export const queueQuery = (state: string, owner: string, topic = '') => queryOptions({ queryKey: [...chatKeys.queue, state, owner, topic], queryFn: () => api<ChatSummary[]>(`/operations/conversations?state=${state}&owner=${owner}${topic ? '&topic=' + topic : ''}`), refetchInterval: 15000 });
export const threadQuery = (id: string) => queryOptions({ queryKey: chatKeys.detail(id), queryFn: () => api<ChatDetail>('/conversations/' + id), refetchInterval: liveAware(60000, 5000) });
export const supportSessionQuery = (account: string, enabled: boolean) => queryOptions({ queryKey: chatKeys.support(account), queryFn: () => api<{ id: string | null }>('/conversations/support'), enabled });

export const assistantOrdersQuery = (buyer: string, text: string) => queryOptions({
  queryKey: ['assistant-orders', buyer, text] as const,
  queryFn: ({ signal }) => api<AssistantOrder[]>('/conversations/assistant/orders' + (text ? '?' + new URLSearchParams({ q: text }) : ''), { signal }),
});

export const assistantAvailabilityQuery = (buyer: string, enabled: boolean) => queryOptions({
  queryKey: ['assistant-availability', buyer] as const,
  queryFn: () => api<{ geminiEnabled: boolean; agent?: boolean }>('/conversations/assistant/availability'),
  enabled,
  retry: false,
  staleTime: 60_000,
});

/** What the conversational assistant found, built by the server from its look-ups (never from the model's words): where it leads and what it says. */
export interface AgentCard { kind: 'ORDER' | 'CASE' | 'WALLET' | 'COUPON' | 'PRODUCT' | 'AUCTION'; ref: string; title: string; subtitle: string; lines: string[]; link: string }
/** Something the assistant offers to do. Nothing happens until the user confirms it. */
export interface AgentAction { id: string; kind: 'CANCEL_REQUEST' | 'COMPLAINT' | 'STAFF_MESSAGE' | 'ADD_TO_CART' | 'FOLLOW_AUCTION'; title: string; lines: string[]; confirm_label: string; expires_at: string }
/** mode AI: answered by the assistant. UNAVAILABLE (off, unreachable or failed) and LIMIT (today's questions used up): the page shows its fixed help instead. */
export interface AgentReply { mode: 'AI' | 'UNAVAILABLE' | 'LIMIT'; text: string; cards: AgentCard[]; actions: AgentAction[]; sources: AssistantCitation[]; needs_staff: boolean }
export interface ActionOutcome { id: string; state: 'EXECUTED' | 'DISMISSED' | 'EXPIRED' | 'FAILED' | 'PROPOSED'; message: string | null; link: string | null }
export interface AgentTurn { role: 'user' | 'assistant'; text: string }

/** The model may take several look-ups to answer, so this call waits longer than the usual fifteen seconds. */
export const askAgent = (question: string, history: AgentTurn[]) =>
  api<AgentReply>('/conversations/assistant/chat', { method: 'POST', body: JSON.stringify({ question, history }), signal: AbortSignal.timeout(65000) });
export const confirmAgentAction = (id: string) => command<ActionOutcome>('/conversations/assistant/actions/' + id + '/confirm');
export const dismissAgentAction = (id: string) => command<ActionOutcome>('/conversations/assistant/actions/' + id + '/dismiss');

export const askAssistant = (question: string) => command<AssistantAnswer>('/conversations/assistant/answer', { question });

export const startConversation = (body: { kind: 'SUPPORT' | 'ORDER' | 'SHOP'; sellerId?: string; orderId?: string; caseId?: string; subject?: string; text: string; startKey?: string }) => command<ChatDetail>('/conversations', body);
export const sendMessage = (id: string, text: string) => command<ChatDetail>('/conversations/' + id + '/messages', { text });
export const closeConversation = (id: string) => command<ChatDetail>('/conversations/' + id + '/close');
export const claimConversation = (id: string) => command<ChatDetail>('/operations/conversations/' + id + '/claim');
