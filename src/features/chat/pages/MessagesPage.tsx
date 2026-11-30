import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { chatKeys, inboxQuery, queueQuery, startConversation, SUPPORT_TOPIC, type ChatSummary, type SupportTopic } from '../api';
import { SupportAssistant } from '../components/SupportAssistant';
import { Thread } from '../components/Thread';
import { useSession } from '../../identity/hooks/useSession';
import { shopQuery } from '../../catalog/api';
import { useRoute } from '../../../shared/lib/router';
import { go } from '../../../shared/lib/navigation';
import { relativeTime } from '../../../shared/lib/format';
import { useAction } from '../../../shared/hooks/useAction';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { OpsHeader } from '../../../shared/ui/OpsHeader';

/** A line of an inbox or a queue. */
export function ConversationRow({ c, active, onPick }: { c: ChatSummary; active: boolean; onPick: () => void }) {
  return <li><button type="button" onClick={onPick} aria-current={active ? 'true' : undefined} className={`w-full text-left rounded-lg p-3 flex flex-col gap-0.5 ${active ? 'bg-surface-container-high ring-1 ring-primary/50' : 'bg-surface-container hover:bg-surface-container-high'}`}>
    <span className="flex items-center gap-2"><strong className="font-label-lg text-label-lg truncate flex-1">{c.subject}</strong>{c.unread > 0 && <span className="min-w-5 h-5 px-1.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm inline-flex items-center justify-center" aria-label={`${c.unread} tin chưa đọc`}>{c.unread}</span>}</span>
    <span className="font-body-sm text-body-sm text-on-surface-variant truncate">{c.with}{c.order_number ? ` · đơn #${c.order_number}` : ''}{c.status === 'CLOSED' ? ' · đã đóng' : ''}</span>
    {c.topic && <span className="nx-chip self-start" data-testid="conversation-topic">{SUPPORT_TOPIC[c.topic] ?? c.topic}</span>}
    <span className="font-body-sm text-body-sm text-outline truncate">{c.last_message}</span>
    <span className="font-label-sm text-label-sm text-outline">{relativeTime(c.last_message_at)}</span>
  </button></li>;
}

/** Messages of a buyer or a seller: the inbox on the left, the open conversation on the right. {@code id} is the conversation from the address, {@code 'new'} starts one. */
export function MessagesPage({ id }: { id?: string }) {
  const { me, can } = useSession();
  const canAskSupport = can('CHAT.SUPPORT');
  const inbox = useQuery(inboxQuery());
  const rows = inbox.data ?? [];
  const assistant = id === 'assistant';
  const open = id && id !== 'new' && !assistant ? id : '';
  const activePanel = !!open || id === 'new' || assistant;
  return <div className="max-w-[1240px] mx-auto w-full px-gutter-mobile md:px-gutter py-space-lg flex flex-col gap-space-lg">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="font-headline-lg text-headline-lg">Tin nhắn</h1><p className="font-body-md text-body-md text-on-surface-variant mt-1">Trao đổi với cửa hàng, về đơn hàng, hoặc liên hệ bộ phận hỗ trợ Nexus.</p></div>
      {canAskSupport && !assistant && <div className="flex flex-wrap gap-2">
        <Link to="messages/new?kind=SUPPORT" className="nx-btn-secondary"><Icon name="support_agent" className="text-[18px]" />Nhắn cho hỗ trợ</Link>
        <Link to="messages/assistant" className="nx-btn"><Icon name="help" className="text-[18px]" />Trợ lý hỗ trợ</Link>
      </div>}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-stretch lg:h-[calc(100dvh-17rem)] lg:min-h-[520px]" data-testid="messages-layout">
      <aside className={`lg:col-span-4 flex-col gap-2 lg:overflow-y-auto lg:pr-1 ${activePanel ? 'hidden lg:flex' : 'flex'}`} aria-label="Danh sách hội thoại">
        <QueryState pending={inbox.isPending} error={inbox.error} empty={!rows.length} emptyText={canAskSupport ? 'Chưa có hội thoại nào. Vào trang sản phẩm hoặc cửa hàng và bấm “Nhắn cửa hàng”, hoặc liên hệ hỗ trợ.' : 'Chưa có hội thoại nào. Mở đơn bán để nhắn cho người mua.'}><ul className="flex flex-col gap-2" data-testid="inbox">{rows.map((c) => <ConversationRow key={c.id} c={c} active={c.id === open} onPick={() => go('messages/' + c.id)} />)}</ul></QueryState>
      </aside>
      <div className="min-w-0 lg:col-span-8 lg:h-full lg:overflow-y-auto">
        {activePanel && <Link to="messages" className={`nx-btn-ghost mb-2 ${assistant ? '' : 'lg:hidden'}`}><Icon name="arrow_back" className="text-[18px]" />Tất cả hội thoại</Link>}
        {assistant && (canAskSupport && me ? <SupportAssistant key={me.id} buyer={me.id} /> : <p role="status">Tài khoản này chưa có quyền sử dụng trợ lý hỗ trợ.</p>)}
        {id === 'new' && <NewConversation canAskSupport={canAskSupport} />}
        {open && <Thread id={open} />}
        {!activePanel && <p className="hidden lg:grid h-full place-items-center rounded-xl bg-surface-container-low p-8 text-center font-body-md text-body-md text-on-surface-variant">Chọn một hội thoại để xem tin nhắn.</p>}
      </div>
    </div>
  </div>;
}

/** The form that starts a conversation: with a shop, with the seller of an order, or with support. The address says which: ?kind=SHOP&seller=<id>, ?kind=ORDER&order=<id> or ?kind=SUPPORT. */
function NewConversation({ canAskSupport }: { canAskSupport: boolean }) {
  const { query } = useRoute();
  const asked = query.get('kind');
  const kind = asked === 'ORDER' ? 'ORDER' : asked === 'SHOP' ? 'SHOP' : 'SUPPORT';
  const seller = query.get('seller') ?? '';
  const shop = useQuery({ ...shopQuery(seller), enabled: kind === 'SHOP' && !!seller });
  const order = query.get('order') ?? '';
  const caseId = query.get('case') ?? '';
  const [subject, setSubject] = useState('');
  const [text, setText] = useState('');
  const action = useAction([chatKeys.all]);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    action.mutate(async () => { const d = await startConversation({ kind, ...(kind === 'SHOP' ? { sellerId: seller } : {}), ...(order ? { orderId: order } : {}), ...(order && caseId && kind === 'SUPPORT' ? { caseId } : {}), ...(subject.trim() ? { subject: subject.trim() } : {}), text: text.trim() }); go('messages/' + d.header.id); });
  };
  if (kind === 'SUPPORT' && !canAskSupport) return <p role="status">Tài khoản này có thể nhắn cho người mua từ trang đơn bán.</p>;
  return <form onSubmit={submit} className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" data-testid="new-conversation">
    <h2 className="font-headline-sm text-headline-sm">{kind === 'ORDER' ? 'Nhắn về đơn hàng' : kind === 'SHOP' ? `Nhắn cho ${shop.data?.name ?? 'cửa hàng'}` : 'Nhắn cho hỗ trợ NEXUS'}</h2>
    {kind === 'SUPPORT' && <label className="nx-label">Chủ đề<input className="nx-input h-11" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={120} placeholder={order ? 'Cần hỗ trợ đơn hàng này' : 'Bạn cần hỗ trợ điều gì?'} /></label>}
    <label className="nx-label">Tin nhắn *<textarea className="nx-input" rows={4} required maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} /></label>
    {kind !== 'SUPPORT' && <p className="font-body-sm text-body-sm text-on-surface-variant">Số điện thoại, email và đường dẫn bị ẩn trong tin nhắn giữa người mua và người bán.</p>}
    <ErrorMessage error={action.error} />
    <div className="flex justify-end gap-2"><Link to="messages" className="nx-btn-ghost">Hủy</Link><button type="submit" className="nx-btn" disabled={action.isPending || !text.trim()}>{action.isPending ? 'Đang gửi…' : 'Gửi'}</button></div>
  </form>;
}

/** The support queue for staff: conversations waiting for someone, the ones they have taken, and the open one beside the list. */
export function StaffConversationsPage() {
  const [state, setState] = useState('active');
  const [owner, setOwner] = useState('any');
  const [topic, setTopic] = useState('');
  const [open, setOpen] = useState('');
  const q = useQuery(queueQuery(state, owner, topic));
  const rows = q.data ?? [];
  return <>
    <OpsHeader title="Hộp thư hỗ trợ" lead="Mỗi người mua hoặc người bán có một hội thoại hỗ trợ. Nhận hội thoại để theo dõi và trả lời." />
    <div className="flex flex-wrap gap-3 mb-4">
      <label className="nx-label">Trạng thái<select className="nx-input h-10" value={state} onChange={(e) => setState(e.target.value)}><option value="active">Đang mở</option><option value="closed">Đã đóng</option><option value="all">Tất cả</option></select></label>
      <label className="nx-label">Người xử lý<select className="nx-input h-10" value={owner} onChange={(e) => setOwner(e.target.value)}><option value="any">Tất cả</option><option value="mine">Của tôi</option><option value="unassigned">Chưa có người nhận</option></select></label>
      <label className="nx-label">Chủ đề<select className="nx-input h-10" value={topic} onChange={(e) => setTopic(e.target.value)}><option value="">Tất cả</option>{(Object.keys(SUPPORT_TOPIC) as SupportTopic[]).map((t) => <option key={t} value={t}>{SUPPORT_TOPIC[t]}</option>)}</select></label>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-stretch lg:h-[calc(100dvh-19rem)] lg:min-h-[520px]" data-testid="staff-messages-layout">
      <aside className={`lg:col-span-4 lg:overflow-y-auto lg:pr-1 ${open ? 'hidden lg:block' : ''}`} aria-label="Hàng đợi hỗ trợ"><QueryState pending={q.isPending} error={q.error} onRetry={() => void q.refetch()} empty={!rows.length} emptyText="Không có hội thoại trong bộ lọc này."><ul className="flex flex-col gap-2" data-testid="support-queue">{rows.map((c) => <ConversationRow key={c.id} c={c} active={c.id === open} onPick={() => setOpen(c.id)} />)}</ul></QueryState></aside>
      <div className="min-w-0 lg:col-span-8 lg:h-full">
        {open ? <>
          <button type="button" onClick={() => setOpen('')} className="lg:hidden nx-btn-ghost mb-2"><Icon name="arrow_back" className="text-[18px]" />Hàng đợi hỗ trợ</button>
          <Thread id={open} />
        </> : <p className="hidden lg:grid h-full place-items-center rounded-xl bg-surface-container-low p-8 text-center font-body-md text-body-md text-on-surface-variant">Chọn một hội thoại để xem tin nhắn.</p>}
      </div>
    </div>
  </>;
}
