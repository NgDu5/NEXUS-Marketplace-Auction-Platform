import { useEffect, useId, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { chatKeys, claimConversation, closeConversation, sendMessage, startConversation, threadQuery, type ChatDetail } from '../api';
import { subscribeLive } from '../../../shared/live/live';
import { time } from '../../../shared/lib/format';
import { useAction } from '../../../shared/hooks/useAction';
import { Badge } from '../../../shared/ui/Badge';
import { ErrorMessage, Notice, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { useSession } from '../../identity/hooks/useSession';

const MAX = 1000;

/** One conversation: the messages, a box to answer, and (for staff) taking it. It reads again whenever the live channel says it changed. */
export function Thread({ id, onClosed, compact = false }: { id: string; onClosed?: () => void; compact?: boolean }) {
  const client = useQueryClient();
  const q = useQuery(threadQuery(id));
  useEffect(() => subscribeLive('conversation:' + id, () => { void client.invalidateQueries({ queryKey: chatKeys.detail(id) }); void client.invalidateQueries({ queryKey: chatKeys.inbox }); }), [id, client]);
  return <QueryState pending={q.isPending} error={q.error} onRetry={() => void q.refetch()}>{q.data && <Body d={q.data} id={id} onClosed={onClosed} compact={compact} />}</QueryState>;
}

function Body({ d, id, onClosed, compact }: { d: ChatDetail; id: string; onClosed?: () => void; compact: boolean }) {
  const textId = useId();
  const { workspace, can } = useSession();
  const staff = workspace === 'operations' || workspace === 'admin';
  const orderPath = workspace === 'seller' ? 'seller/orders/' : staff ? 'operations/orders/' : 'orders/';
  const [text, setText] = useState('');
  const requestKey = useRef('');
  const messages = useRef<HTMLDivElement>(null);
  const refresh = [chatKeys.all];
  const send = useAction(refresh);
  const close = useAction(refresh);
  const claim = useAction(refresh);
  useEffect(() => { if (messages.current) messages.current.scrollTop = messages.current.scrollHeight; }, [d.messages.length]);
  const h = d.header;
  const submit = () => {
    const t = text.trim();
    if (!t || send.isPending) return;
    send.mutate(async () => {
      if (h.kind === 'SUPPORT' && can('CHAT.SUPPORT')) {
        if (!requestKey.current) requestKey.current = crypto.randomUUID();
        await startConversation({ kind: 'SUPPORT', text: t, startKey: requestKey.current });
      } else await sendMessage(id, t);
      requestKey.current = '';
      setText('');
    });
  };
  return <section className={`rounded-xl bg-surface-container-low flex flex-col ${compact ? 'min-h-0 max-h-[min(30rem,calc(100dvh-10rem))]' : 'min-h-[420px] h-[calc(100dvh-14rem)] lg:h-full'}`} aria-label={'Hội thoại ' + h.subject} data-testid="thread">
    <header className="px-5 py-4 border-b border-outline-variant/30 flex flex-wrap items-center gap-x-3 gap-y-1">
      <div className="min-w-0 flex-1">{!compact && <h2 className="font-headline-sm text-headline-sm truncate">{h.subject}</h2>}
        <p className="font-body-sm text-body-sm text-on-surface-variant">{h.with}{h.order_id && <> · <Link to={orderPath + h.order_id} className="text-primary hover:underline">Đơn #{h.order_number}</Link></>}{d.assignee_name && h.kind === 'SUPPORT' ? ` · nhân viên ${d.assignee_name}` : ''}</p></div>
      <Badge value={h.status === 'OPEN' ? 'ACTIVE' : 'ARCHIVED'} label={h.status === 'OPEN' ? 'Đang mở' : 'Đã đóng'} />
      {d.can_claim && <button type="button" className="nx-btn h-9 px-3" disabled={claim.isPending} onClick={() => claim.mutate(() => claimConversation(id))}><Icon name="person_add" className="text-[18px]" />{h.assigned ? 'Tiếp quản hội thoại' : 'Nhận hội thoại'}</button>}
      {d.can_close && <button type="button" className="nx-btn-secondary h-9 px-3" disabled={close.isPending} onClick={() => close.mutate(async () => { await closeConversation(id); onClosed?.(); })}>Đóng hội thoại</button>}
    </header>
    {d.notice && <p className="px-5 pt-3 font-body-sm text-body-sm text-on-surface-variant flex items-start gap-1.5"><Icon name="shield" className="text-[16px] mt-0.5" />{d.notice}</p>}
    <div ref={messages} className="min-h-24 flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3" role="log" aria-live="polite" data-testid="messages">
      {d.messages.map((m) => <div key={m.id} className={`flex flex-col max-w-[85%] ${m.mine ? 'self-end items-end' : 'self-start items-start'}`}>
        <span className="font-label-sm text-label-sm text-outline mb-0.5">{m.mine ? 'Bạn' : m.sender_name} · {time(m.created_at)}</span>
        <p className={`rounded-2xl px-4 py-2.5 font-body-md text-body-md whitespace-pre-wrap break-words ${m.mine ? 'bg-primary text-on-primary rounded-br-md' : 'bg-surface-container-high rounded-bl-md'}`}>{m.body}</p>
        {m.topic && <span className="font-body-sm text-body-sm text-outline [overflow-wrap:anywhere]">{m.topic}</span>}
        {m.order_id && <Link to={orderPath + m.order_id} className="font-body-sm text-body-sm text-primary hover:underline">Đơn #{m.order_number}</Link>}
        {m.case_id && staff && <Link to={'operations/cases?case=' + m.case_id} className="font-body-sm text-body-sm text-primary hover:underline">Mở hồ sơ liên quan</Link>}
        {m.masked && <span className="font-label-sm text-label-sm text-outline mt-0.5">Thông tin liên hệ đã được ẩn</span>}
      </div>)}
    </div>
    <ErrorMessage error={send.error ?? close.error ?? claim.error} className="mx-5 mb-2" />
    {d.can_reply ? <form className="border-t border-outline-variant/30 p-4 flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <label className="sr-only" htmlFor={textId}>Tin nhắn</label>
      <textarea id={textId} className="nx-input" rows={2} maxLength={MAX} value={text} readOnly={send.isPending} onChange={(e) => { requestKey.current = ''; setText(e.target.value); }} placeholder={h.status === 'CLOSED' ? 'Nhắn tiếp để mở lại hội thoại…' : 'Nhập tin nhắn…'} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }} />
      <div className="flex items-center justify-between"><span className="font-label-sm text-label-sm text-outline tabular-nums">{text.length}/{MAX}</span><button type="submit" className="nx-btn h-10" disabled={!text.trim() || send.isPending}><Icon name="send" className="text-[18px]" />{send.isPending ? 'Đang gửi…' : 'Gửi'}</button></div>
    </form> : <div className="p-4"><Notice tone="info">Hội thoại đã đóng.</Notice></div>}
  </section>;
}
