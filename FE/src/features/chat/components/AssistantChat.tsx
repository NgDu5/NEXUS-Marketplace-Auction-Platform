import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { askAgent, confirmAgentAction, dismissAgentAction, type AgentAction, type AgentCard, type AgentTurn, type AssistantCitation } from '../api';
import { answerHelp } from '../help';
import { ApiError } from '../../../shared/api/client';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

/** One line of the conversation. An assistant line carries what the server found (cards), offered (actions) and quoted (sources); `fallback` marks the fixed help shown when the AI could not answer. */
type Line =
  | { id: string; role: 'user'; text: string }
  | { id: string; role: 'assistant'; text: string; cards: AgentCard[]; actions: AgentAction[]; sources: AssistantCitation[]; needsStaff: boolean; link?: { to: string; label: string } };

type OfferState = { status: 'running' | 'done' | 'dismissed' | 'failed'; message?: string; link?: string | null };

const SUGGESTIONS = ['Đơn hàng của tôi đang ở đâu?', 'Hủy đơn đã thanh toán thì hoàn tiền thế nào?', 'Mã giảm giá nào tôi dùng được?', 'Khi nào có phiên đấu giá?', 'Tìm máy ảnh film dưới 5 triệu', 'Ví của tôi còn bao nhiêu?'];
const CARD_ICON: Record<AgentCard['kind'], string> = { ORDER: 'receipt_long', CASE: 'support_agent', WALLET: 'account_balance_wallet', COUPON: 'sell', PRODUCT: 'storefront', AUCTION: 'gavel' };
const MAX_LINES = 30;

const storeKey = (buyer: string) => 'nexus.assistant.chat.' + buyer;

function restore(buyer: string): { lines: Line[]; offers: Record<string, OfferState> } {
  try {
    const raw = sessionStorage.getItem(storeKey(buyer));
    if (!raw) return { lines: [], offers: {} };
    const parsed = JSON.parse(raw) as { lines?: Line[]; offers?: Record<string, OfferState> };
    // a request that was still running when the page was left is not known to have finished: the offer is shown again, and the server answers a repeated confirmation with the same result
    const offers = Object.fromEntries(Object.entries(parsed.offers ?? {}).filter(([, offer]) => offer.status !== 'running'));
    return { lines: Array.isArray(parsed.lines) ? parsed.lines.slice(-MAX_LINES) : [], offers };
  } catch { return { lines: [], offers: {} }; }
}

/** The fixed help shown when the AI is off, out of questions for the day, or unreachable: the same local answers the page has always had. */
function fixedHelp(question: string, why: 'UNAVAILABLE' | 'LIMIT' | 'ERROR'): Line {
  const prefix = why === 'LIMIT' ? 'Hôm nay bạn đã dùng hết lượt hỏi trợ lý. ' : why === 'ERROR' ? 'Chưa kết nối được trợ lý. ' : 'Trợ lý đang tạm nghỉ. ';
  const help = answerHelp(question);
  const base = { id: crypto.randomUUID(), role: 'assistant' as const, cards: [], actions: [], sources: [] };
  if (help.kind === 'answer') return { ...base, text: prefix + 'Đây là hướng dẫn có sẵn: ' + help.topic.answer, needsStaff: true, link: { to: 'messages/assistant?topic=' + help.topic.id, label: 'Đọc hướng dẫn' } };
  if (help.kind === 'order') return { ...base, text: prefix + 'Mở Đơn hàng của tôi để xem trạng thái và vận đơn.', needsStaff: true, link: { to: 'orders', label: 'Đơn hàng của tôi' } };
  return { ...base, text: prefix + 'Bạn có thể thử hỏi lại ngắn gọn hơn, hoặc nhắn cho nhân viên.', needsStaff: true };
}

/** Said with every answer and while one is being written. */
const AI_NOTE = 'Trợ lý AI có thể mắc sai sót. Hãy kiểm tra lại thông tin quan trọng.';

export function AssistantChat({ buyer, onHandoff }: { buyer: string; onHandoff: (text: string) => void }) {
  const queryClient = useQueryClient();
  const [state] = useState(() => restore(buyer));
  const [lines, setLines] = useState<Line[]>(state.lines);
  const [offers, setOffers] = useState<Record<string, OfferState>>(state.offers);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { sessionStorage.setItem(storeKey(buyer), JSON.stringify({ lines: lines.slice(-MAX_LINES), offers })); } catch { /* the conversation just is not kept */ }
  }, [buyer, lines, offers]);

  // a new answer is read from its top; the question and the waiting line are followed to the bottom
  useEffect(() => {
    const last = lines[lines.length - 1];
    if (!pending && last?.role === 'assistant') document.getElementById('assistant-line-' + last.id)?.scrollIntoView?.({ block: 'start' });
    else end.current?.scrollIntoView?.({ block: 'end' });
  }, [lines.length, pending]); // eslint-disable-line react-hooks/exhaustive-deps

  async function send(raw: string) {
    const question = raw.trim();
    if (!question || pending) return;
    const history: AgentTurn[] = lines.slice(-8).map((line) => ({ role: line.role, text: line.text }));
    setLines((current) => [...current, { id: crypto.randomUUID(), role: 'user', text: question }]);
    setInput('');
    setPending(true);
    try {
      const reply = await askAgent(question, history);
      const mode = reply.mode;
      if (mode === 'AI') {
        setLines((current) => [...current, { id: crypto.randomUUID(), role: 'assistant', text: reply.text, cards: reply.cards, actions: reply.actions, sources: reply.sources, needsStaff: reply.needs_staff }]);
      } else {
        setLines((current) => [...current, fixedHelp(question, mode)]);
      }
    } catch {
      setLines((current) => [...current, fixedHelp(question, 'ERROR')]);
    } finally {
      setPending(false);
    }
  }

  async function decide(action: AgentAction, confirm: boolean) {
    setOffers((current) => ({ ...current, [action.id]: { status: 'running' } }));
    try {
      const outcome = await (confirm ? confirmAgentAction(action.id) : dismissAgentAction(action.id));
      const status = outcome.state === 'EXECUTED' ? 'done' : outcome.state === 'DISMISSED' ? 'dismissed' : 'failed';
      setOffers((current) => ({ ...current, [action.id]: { status, message: outcome.message ?? undefined, link: outcome.link } }));
      if (outcome.state === 'EXECUTED') void queryClient.invalidateQueries();
    } catch (error) {
      const message = error instanceof ApiError && error.outcomeUnknown ? 'Chưa rõ yêu cầu đã được thực hiện hay chưa. Hãy kiểm tra lại trong ứng dụng trước khi thử lại.' : error instanceof Error ? error.message : 'Không thực hiện được.';
      setOffers((current) => ({ ...current, [action.id]: { status: 'failed', message } }));
    }
  }

  const lastQuestion = [...lines].reverse().find((line) => line.role === 'user')?.text ?? '';

  return <div className="space-y-3" data-testid="assistant-chat">
    <p className="font-label-sm text-label-sm text-on-surface-variant">Trợ lý chỉ tra cứu dữ liệu trong tài khoản của bạn khi bạn hỏi. Số điện thoại, email và số thẻ được che trước khi xử lý; thông tin được bảo mật theo <Link to="policies/privacy" className="text-primary hover:underline">Chính sách bảo mật</Link>. Vui lòng không gửi mật khẩu hoặc mã OTP.</p>
    <div role="log" aria-live="polite" aria-label="Cuộc trò chuyện với trợ lý" className="space-y-3">
      {!lines.length && <div className="space-y-2">
        <p className="font-body-md text-body-md">Xin chào! Mình có thể tra đơn, hoàn tiền, ví và mã giảm giá của bạn, tìm sản phẩm hoặc phiên đấu giá, giải thích quy định, và chuẩn bị giúp bạn các thao tác (bạn luôn là người bấm xác nhận).</p>
        <div className="flex flex-wrap gap-2" aria-label="Câu hỏi gợi ý">
          {SUGGESTIONS.map((text) => <button key={text} type="button" className="nx-btn-secondary min-h-10 !whitespace-normal !text-left" onClick={() => void send(text)}>{text}</button>)}
        </div>
      </div>}
      {lines.map((line) => line.role === 'user'
        ? <div key={line.id} className="flex justify-end"><p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-primary/15 px-3 py-2 font-body-md text-body-md">{line.text}</p></div>
        : <AssistantLine key={line.id} line={line} offers={offers} onDecide={decide} onHandoff={() => onHandoff(lastQuestion)} />)}
      {pending && <p role="status" className="flex items-center gap-2 font-body-md text-body-md text-on-surface-variant"><Icon name="progress_activity" className="text-[18px] animate-spin" />Trợ lý đang soạn câu trả lời…</p>}
      {pending && <p className="font-label-sm text-label-sm text-outline">{AI_NOTE}</p>}
      <div ref={end} className="scroll-mb-32" />
    </div>
    <div className="sticky bottom-0 z-[1] -mb-1 space-y-2 bg-surface-container-low pb-1 pt-2">
    <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); void send(input); }}>
      <label htmlFor="assistant-chat-input" className="sr-only">Hỏi trợ lý</label>
      <input id="assistant-chat-input" type="text" className="nx-input min-w-0 h-11 flex-1" placeholder="Hỏi trợ lý Nexus…" value={input} maxLength={500} disabled={pending} onChange={(event) => setInput(event.target.value)} />
      <button type="submit" className="nx-btn" disabled={!input.trim() || pending}><Icon name="send" className="text-[18px]" />Gửi</button>
    </form>
    <div className="flex flex-wrap justify-between gap-2 border-t border-outline-variant/40 pt-3">
      <button type="button" className="nx-btn-ghost" onClick={() => onHandoff(lastQuestion)}><Icon name="support_agent" className="text-[18px]" />Gặp nhân viên</button>
      {!!lines.length && <button type="button" className="nx-btn-ghost" disabled={pending} onClick={() => { setLines([]); setOffers({}); }}>Cuộc trò chuyện mới</button>}
    </div>
    </div>
  </div>;
}

function AssistantLine({ line, offers, onDecide, onHandoff }: { line: Extract<Line, { role: 'assistant' }>; offers: Record<string, OfferState>; onDecide: (action: AgentAction, confirm: boolean) => void; onHandoff: () => void }) {
  return <div id={'assistant-line-' + line.id} className="flex justify-start scroll-mt-2"><div className="max-w-[95%] space-y-2 rounded-2xl rounded-bl-sm bg-surface-container px-3 py-2">
    <p className="whitespace-pre-wrap font-body-md text-body-md">{line.text}</p>
    <p className="font-label-sm text-label-sm text-outline">{AI_NOTE}</p>
    {!!line.cards.length && <ul className="grid gap-2" aria-label="Kết quả tra cứu">
      {line.cards.map((card) => <li key={card.kind + card.ref}><Link to={card.link} className="flex gap-3 rounded-lg border border-outline-variant/60 bg-surface-container-low p-3 hover:border-primary">
        <Icon name={CARD_ICON[card.kind] ?? 'info'} className="text-[22px] text-primary" />
        <span className="min-w-0 space-y-0.5">
          <span className="block font-label-lg text-label-lg">{card.title}</span>
          {card.subtitle && <span className="block font-label-md text-label-md text-primary">{card.subtitle}</span>}
          {card.lines.map((text) => <span key={text} className="block font-body-sm text-body-sm text-on-surface-variant">{text}</span>)}
        </span>
      </Link></li>)}
    </ul>}
    {line.actions.map((action) => <Offer key={action.id} action={action} state={offers[action.id]} onDecide={onDecide} />)}
    {!!line.sources.length && <details className="font-body-sm text-body-sm text-on-surface-variant">
      <summary className="cursor-pointer">Theo hướng dẫn Nexus ({line.sources.length})</summary>
      <ul className="mt-1 space-y-1">{line.sources.map((source) => <li key={source.id}><strong>{source.title}:</strong> {source.excerpt}</li>)}</ul>
    </details>}
    {line.link && <Link to={line.link.to} className="inline-flex min-h-10 items-center gap-1.5 text-primary underline underline-offset-4"><Icon name="article" className="text-[18px]" />{line.link.label}</Link>}
    {line.needsStaff && <button type="button" className="nx-btn-secondary min-h-10" onClick={onHandoff}><Icon name="support_agent" className="text-[18px]" />Nhắn cho nhân viên</button>}
  </div></div>;
}

function Offer({ action, state, onDecide }: { action: AgentAction; state?: OfferState; onDecide: (action: AgentAction, confirm: boolean) => void }) {
  const [now] = useState(() => Date.now());
  const expired = new Date(action.expires_at).getTime() < now;
  return <div className="space-y-2 rounded-lg border border-primary/40 bg-surface-container-low p-3" data-testid="assistant-offer">
    <p className="font-label-lg text-label-lg">{action.title}</p>
    <ul className="space-y-0.5 font-body-sm text-body-sm text-on-surface-variant">{action.lines.map((text) => <li key={text}>{text}</li>)}</ul>
    {(!state || state.status === 'running') && !expired && <>
      <p className="font-label-sm text-label-sm text-on-surface-variant">Chưa có gì được thực hiện cho đến khi bạn bấm xác nhận.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="nx-btn" disabled={state?.status === 'running'} onClick={() => onDecide(action, true)}>{state?.status === 'running' ? 'Đang gửi…' : action.confirm_label}</button>
        <button type="button" className="nx-btn-ghost" disabled={state?.status === 'running'} onClick={() => onDecide(action, false)}>Bỏ qua</button>
      </div>
    </>}
    {!state && expired && <p role="status" className="font-body-sm text-body-sm text-on-surface-variant">Đề xuất đã hết hạn. Hãy nhờ trợ lý đề xuất lại.</p>}
    {state?.status === 'done' && <p role="status" className="flex flex-wrap items-center gap-2 font-body-md text-body-md"><Icon name="check_circle" className="text-[18px] text-primary" fill />{state.message}{state.link && <Link to={state.link} className="text-primary underline underline-offset-4">Xem</Link>}</p>}
    {state?.status === 'dismissed' && <p role="status" className="font-body-sm text-body-sm text-on-surface-variant">Đã bỏ qua đề xuất này.</p>}
    {state?.status === 'failed' && <p role="alert" className="font-body-md text-body-md text-error">{state.message ?? 'Không thực hiện được.'}</p>}
  </div>;
}
