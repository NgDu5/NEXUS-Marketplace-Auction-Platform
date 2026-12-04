import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { askAssistant, assistantAvailabilityQuery, assistantOrdersQuery, chatKeys, startConversation, type AssistantCitation, type AssistantOrder } from '../api';
import { answerHelp, helpTopics, orderNumberIn, type HelpResult, type HelpTopic } from '../help';
import { AssistantChat } from './AssistantChat';
import { ApiError } from '../../../shared/api/client';
import { useAction } from '../../../shared/hooks/useAction';
import { labels } from '../../../shared/lib/labels';
import { go } from '../../../shared/lib/navigation';
import { useRoute, withQuery } from '../../../shared/lib/router';
import { ErrorMessage, Notice, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { useSession } from '../../identity/hooks/useSession';

interface SupportDraft {
  startKey: string;
  subject: string;
  text: string;
  order?: AssistantOrder;
}

export function SupportAssistant({ buyer, onConversation }: { buyer: string; onConversation?: (id: string) => void }) {
  const { query } = useRoute();
  const article = helpTopics.find((topic) => topic.id === query.get('topic'));
  const [question, setQuestion] = useState('');
  const [asked, setAsked] = useState('');
  const [result, setResult] = useState<HelpResult>();
  const [draft, setDraft] = useState<SupportDraft>();
  const availability = useQuery(assistantAvailabilityQuery(buyer, !article));
  const assistant = useMutation({ mutationFn: askAssistant });
  const citations = assistant.data?.kind === 'GEMINI' ? assistant.data.citations : undefined;
  // when the conversational assistant is on, it replaces the question box and the fixed help below (which stays as its fallback)
  const agent = !!availability.data?.agent;
  const lookingUpOrder = result?.kind === 'order' || assistant.data?.kind === 'ORDER';
  const orderNumber = lookingUpOrder ? orderNumberIn(asked) : '';

  function choose(topic: HelpTopic) {
    assistant.reset();
    setAsked('');
    setResult({ kind: 'answer', topic });
  }

  function lookupOrder() {
    assistant.reset();
    setAsked('');
    setResult({ kind: 'order' });
  }

  function handoff(order?: AssistantOrder) {
    const subject = order
      ? 'Cần hỗ trợ đơn ' + order.order_number
      : (citations?.[0]?.title ?? (result?.kind === 'answer' ? result.topic.title : 'Cần hỗ trợ'));
    setDraft({
      startKey: crypto.randomUUID(),
      subject,
      text: asked,
      order,
    });
  }

  if (article) return <PolicyArticle topic={article} />;
  if (draft) return <HandoffForm draft={draft} onCancel={() => setDraft(undefined)} onConversation={onConversation && ((id) => { setDraft(undefined); onConversation(id); })} />;

  return <section className="min-w-0 rounded-xl bg-surface-container-low px-4 py-5 sm:p-6 space-y-5" aria-labelledby="assistant-title">
    <header className="space-y-1">
      <h2 id="assistant-title" className="font-headline-md text-headline-md">Trợ lý hỗ trợ</h2>
      <p className="font-body-md text-body-md text-on-surface-variant">Hỏi về mua bán trên Nexus hoặc tra cứu đơn của bạn.</p>
    </header>
    {agent && <AssistantChat buyer={buyer} onHandoff={(text) => setDraft({ startKey: crypto.randomUUID(), subject: 'Cần hỗ trợ', text })} />}
    {!agent && <>
    <form className="space-y-2" onSubmit={(event) => {
      event.preventDefault();
      const text = question.trim();
      if (!text || assistant.isPending) return;
      assistant.reset();
      const local = answerHelp(text);
      setAsked(text);
      setResult(local);
      if (availability.data?.geminiEnabled && local.kind !== 'order') assistant.mutate(text);
    }}>
      <label htmlFor="assistant-question" className="nx-label">Bạn cần hỗ trợ điều gì?</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id="assistant-question" type="search" className="nx-input min-w-0 h-11 flex-1" placeholder="Ví dụ: Đơn hàng của tôi ở đâu?" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={240} />
        <button type="submit" className="nx-btn" disabled={!question.trim() || assistant.isPending}>Tìm câu trả lời</button>
      </div>
    </form>
    {assistant.isPending && <p role="status" className="font-body-md text-body-md text-on-surface-variant">Đang tìm trong hướng dẫn Nexus…</p>}
    {!!citations?.length && <PolicyAnswer citations={citations} />}
    {!lookingUpOrder && !citations?.length && result?.kind === 'answer' && <div className="space-y-2 border-t border-outline-variant/40 pt-4">
      <h3 className="font-label-lg text-label-lg">{result.topic.title}</h3>
      <p role={assistant.isPending ? undefined : 'status'} className="max-w-[65ch] text-on-surface-variant font-body-md text-body-md">{result.topic.answer}</p>
      <Link to={withQuery('messages/assistant', { topic: result.topic.id })} className="inline-flex min-h-10 items-center gap-1.5 text-primary underline underline-offset-4">
        <Icon name="article" className="text-[18px]" />
        Đọc hướng dẫn
      </Link>
    </div>}
    {lookingUpOrder && <OrderLookup key={orderNumber} buyer={buyer} initialOrderNumber={orderNumber} onHandoff={handoff} />}
    {!assistant.isPending && !lookingUpOrder && !citations?.length && result?.kind === 'clarify' &&
      <p role="status" className="font-body-md text-body-md text-on-surface-variant">Bạn có thể chọn chủ đề gần nhất hoặc nhắn cho nhân viên.</p>}
    <div className="flex flex-wrap justify-between gap-2 border-t border-outline-variant/40 pt-3">
      {lookingUpOrder && <button type="button" className="nx-btn-ghost" onClick={() => { assistant.reset(); setAsked(''); setResult(undefined); }}>Các chủ đề khác</button>}
      <button type="button" className="nx-btn-ghost" onClick={() => handoff()}><Icon name="support_agent" className="text-[18px]" />Gặp nhân viên</button>
    </div>
    {!lookingUpOrder && <div className="flex flex-wrap items-start gap-2" aria-label="Chủ đề hỗ trợ">
      {(result?.kind === 'clarify' ? result.topics : helpTopics).map((topic) =>
        <button type="button" key={topic.id} className="nx-btn-secondary min-h-11 !whitespace-normal !text-left" onClick={() => choose(topic)}>{topic.title}</button>
      )}
      <button type="button" className="nx-btn-secondary min-h-11" onClick={lookupOrder}>Tra cứu đơn của tôi</button>
    </div>}
    </>}
  </section>;
}

function PolicyAnswer({ citations }: { citations: AssistantCitation[] }) {
  const sources = [...new Map(citations.map((citation) => [citation.topicId, citation])).values()];
  return <div role="status" className="space-y-2 border-t border-outline-variant/40 pt-4">
    <h3 className="font-label-lg text-label-lg">Theo hướng dẫn Nexus</h3>
    <ul aria-label="Nguồn hướng dẫn Nexus" className="space-y-3">
      {sources.map((source) => <li key={source.topicId} className="max-w-[65ch] space-y-2 font-body-md text-body-md text-on-surface-variant">
        {citations.filter((citation) => citation.topicId === source.topicId).map((citation) => <p key={citation.id}>{citation.excerpt}</p>)}
        <Link to={withQuery('messages/assistant', { topic: source.topicId })} className="inline-flex min-h-11 items-center gap-1.5 text-primary">
          <Icon name="article" className="text-[18px]" />
          <span className="underline underline-offset-4">{source.title}</span>
        </Link>
      </li>)}
    </ul>
  </div>;
}

function PolicyArticle({ topic }: { topic: HelpTopic }) {
  return <article className="rounded-xl bg-surface-container-low px-4 py-5 sm:p-6 space-y-4" aria-labelledby="help-article-title">
    <Link to="messages/assistant" className="nx-btn-ghost"><Icon name="arrow_back" className="text-[18px]" />Trợ lý hỗ trợ</Link>
    <h2 id="help-article-title" className="font-headline-md text-headline-md">{topic.title}</h2>
    <p className="max-w-[65ch] font-body-md text-body-md">{topic.answer}</p>
    <ul className="max-w-[65ch] pl-5 list-disc space-y-2 font-body-md text-body-md text-on-surface-variant">
      {topic.details.map((paragraph) => <li key={paragraph}>{paragraph}</li>)}
    </ul>
    <Link to={topic.link.to} className="nx-btn">{topic.link.label}</Link>
  </article>;
}

function OrderLookup({ buyer, initialOrderNumber, onHandoff }: { buyer: string; initialOrderNumber: string; onHandoff: (order: AssistantOrder) => void }) {
  const { workspace } = useSession();
  const [input, setInput] = useState(initialOrderNumber);
  const [search, setSearch] = useState(initialOrderNumber);
  const orders = useQuery(assistantOrdersQuery(buyer, search));
  const [selection, setSelection] = useState<string | null>(null);
  const pickedId = selection ?? (search && orders.data?.length === 1 ? orders.data[0].id : '');
  const picked = orders.data?.find((order) => order.id === pickedId);

  return <section className="space-y-3 border-t border-outline-variant/40 pt-4" aria-labelledby="assistant-order-title">
    <h3 id="assistant-order-title" className="font-label-lg text-label-lg">Tra cứu đơn của tôi</h3>
    <form className="space-y-2" onSubmit={(event) => {
      event.preventDefault();
      if (search !== input.trim()) {
        setSearch(input.trim());
        setSelection(null);
      } else {
        void orders.refetch();
      }
    }}>
      <label htmlFor="assistant-order-search" className="nx-label">Tìm theo mã đơn</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id="assistant-order-search" type="search" className="nx-input min-w-0 h-11 flex-1" maxLength={80} value={input} onChange={(event) => setInput(event.target.value)} />
        <button className="nx-btn-secondary" type="submit">Tìm đơn</button>
      </div>
    </form>
    <QueryState pending={orders.isPending} error={orders.error} onRetry={() => void orders.refetch()} empty={!orders.data?.length} emptyText={search ? 'Không tìm thấy đơn của bạn theo mã này.' : 'Bạn chưa có đơn hàng.'}>
      <div className="space-y-3">
        <label className="nx-label">Chọn đơn để xem trạng thái
          <select className="nx-input h-11" value={pickedId} onChange={(event) => setSelection(event.target.value)}>
            <option value="">Chọn đơn hàng</option>
            {orders.data?.map((order) => <option key={order.id} value={order.id}>{order.order_number} · {labels[order.status]}</option>)}
          </select>
        </label>
        {picked && <div className="space-y-2">
          <dl className="font-body-md text-body-md">
            <div className="flex flex-wrap gap-x-2"><dt className="text-on-surface-variant">Đơn hàng</dt><dd>{labels[picked.status]}</dd></div>
            <div className="flex flex-wrap gap-x-2"><dt className="text-on-surface-variant">Vận đơn</dt><dd>{picked.delivery_status ? labels[picked.delivery_status] : 'Chưa có vận đơn'}</dd></div>
          </dl>
          <div className="flex flex-wrap gap-2">
            <Link to={(workspace === 'seller' ? 'seller/orders/' : 'orders/') + picked.id} className="nx-btn-secondary">Xem chi tiết đơn</Link>
            <button type="button" className="nx-btn" onClick={() => onHandoff(picked)}>Hỏi nhân viên về đơn này</button>
          </div>
        </div>}
      </div>
    </QueryState>
  </section>;
}

function HandoffForm({ draft, onCancel, onConversation }: { draft: SupportDraft; onCancel: () => void; onConversation?: (id: string) => void }) {
  const [subject, setSubject] = useState(draft.subject);
  const [text, setText] = useState(draft.text);
  const send = useAction([chatKeys.all]);
  const resultUnknown = send.error instanceof ApiError && send.error.outcomeUnknown;
  return <form className="rounded-xl bg-surface-container-low px-4 py-5 sm:p-6 space-y-4" onSubmit={(event) => {
    event.preventDefault();
    if (send.isPending || !text.trim() || subject.trim().length < 3) return;
    send.mutate(async () => {
      const result = await startConversation({ kind: 'SUPPORT', orderId: draft.order?.id, subject: subject.trim(), text: text.trim(), startKey: draft.startKey });
      if (onConversation) onConversation(result.header.id);
      else go('messages/' + result.header.id);
    });
  }}>
    <h2 className="font-headline-md text-headline-md">Gửi yêu cầu hỗ trợ</h2>
    {draft.order && <p className="font-body-md text-body-md">Đơn hàng đính kèm <strong>{draft.order.order_number}</strong></p>}
    <p className="font-body-md text-body-md text-on-surface-variant">Kiểm tra nội dung trước khi gửi. Hãy bỏ mật khẩu, mã OTP hoặc số thẻ nếu có.</p>
    <label className="nx-label">Chủ đề
      <input type="text" className="nx-input h-11" value={subject} onChange={(event) => setSubject(event.target.value)} minLength={3} maxLength={120} required readOnly={send.isPending || resultUnknown} />
    </label>
    <label className="nx-label">Nội dung gửi cho nhân viên
      <textarea className="nx-input" value={text} onChange={(event) => setText(event.target.value)} rows={5} maxLength={1000} required readOnly={send.isPending || resultUnknown} />
    </label>
    {resultUnknown ? <Notice tone="warn">Chưa rõ yêu cầu đã gửi hay chưa. Bạn có thể thử gửi lại bản này hoặc kiểm tra trong Tin nhắn.</Notice> : <ErrorMessage error={send.error} />}
    <div className="flex flex-wrap justify-end gap-2">
      {resultUnknown ? <Link to="messages" className="nx-btn-ghost">Mở Tin nhắn</Link> : <button type="button" className="nx-btn-ghost" onClick={onCancel} disabled={send.isPending}>Quay lại</button>}
      <button type="submit" className="nx-btn" disabled={send.isPending || !text.trim() || subject.trim().length < 3}>{send.isPending ? 'Đang gửi…' : resultUnknown ? 'Thử gửi lại' : 'Gửi cho nhân viên'}</button>
    </div>
  </form>;
}
