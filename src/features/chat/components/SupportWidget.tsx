import { useEffect, useId, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { chatKeys, startConversation, supportSessionQuery } from '../api';
import { SupportAssistant } from './SupportAssistant';
import { Thread } from './Thread';
import { useAction } from '../../../shared/hooks/useAction';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

const MODES = [['assistant', 'Trợ lý Nexus'], ['staff', 'Nhân viên hỗ trợ']] as const;

export function SupportWidget({ account, aboveCheckoutBar = false }: { account: string; aboveCheckoutBar?: boolean }) {
  const titleId = useId();
  const panelId = useId();
  const launcher = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const [mode, setMode] = useState<(typeof MODES)[number][0]>('assistant');
  const [knownId, setKnownId] = useState<string>();
  const session = useQuery(supportSessionQuery(account, open && mode === 'staff'));
  const id = knownId ?? session.data?.id;
  const bottom = aboveCheckoutBar ? 'bottom-[calc(max(1rem,env(safe-area-inset-bottom))+5rem)] xl:bottom-[max(1rem,env(safe-area-inset-bottom))]' : 'bottom-[max(1rem,env(safe-area-inset-bottom))]';
  const height = aboveCheckoutBar ? 'max-h-[min(38rem,calc(100dvh-10.5rem))] xl:max-h-[min(38rem,calc(100dvh-5.5rem))]' : 'max-h-[min(38rem,calc(100dvh-5.5rem))]';

  useEffect(() => { if (open) closeButton.current?.focus(); }, [open]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  function openThread(threadId: string) {
    setKnownId(threadId);
    setMode('staff');
  }

  return <div className={`fixed z-50 right-4 ${bottom} flex flex-col items-end gap-3 dark`}>
    {opened && <section id={panelId} role="dialog" aria-labelledby={titleId} hidden={!open}
      className={`w-[min(27rem,calc(100vw-2rem))] ${height} overflow-y-auto overscroll-contain rounded-xl border border-outline-variant bg-surface-container-low text-on-surface`}
      onKeyDown={(event) => { if (event.key === 'Escape') close(); }}>
      <header className="sticky top-0 z-10 border-b border-outline-variant/50 bg-surface-container-low px-4 pt-3 pb-2">
        <div className="flex items-center justify-between gap-2">
          <h2 id={titleId} className="font-headline-sm text-headline-sm">Hỗ trợ Nexus</h2>
          <button ref={closeButton} type="button" className="nx-btn-ghost size-10" aria-label="Thu gọn hỗ trợ" onClick={close}><Icon name="close" /></button>
        </div>
        <div className="grid grid-cols-2 gap-1" role="group" aria-label="Kênh hỗ trợ">
          {MODES.map(([key, label]) => <button key={key} type="button" className={mode === key ? 'nx-btn min-h-10 px-2' : 'nx-btn-ghost min-h-10 px-2'} aria-pressed={mode === key} onClick={() => setMode(key)}>{label}</button>)}
        </div>
      </header>
      <div hidden={mode !== 'assistant'}><SupportAssistant buyer={account} onConversation={openThread} /></div>
      {mode === 'staff' && (id ? <Thread key={id} id={id} compact /> :
        <QueryState pending={session.isPending} error={session.error} onRetry={() => void session.refetch()}>
          <FirstMessage onSent={openThread} />
        </QueryState>)}
    </section>}
    <div className="group relative">
    {!open && <span aria-hidden="true" className="pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-2xl border border-[#D4B483]/35 bg-[#141A17]/95 px-4 py-2 text-right opacity-0 shadow-[0_12px_32px_rgba(0,0,0,0.5)] transition duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100">
      <span className="block text-[13px] font-semibold text-[#F4F5F1]">Bạn cần hỗ trợ gì?</span>
      <span className="block text-[11.5px] text-white/60">Trợ lý Nexus luôn sẵn sàng</span>
    </span>}
    <button
      type="button"
      ref={launcher}
      aria-label="Hỗ trợ"
      className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D4B483]/40 bg-[#141A17]/92 text-[#D4B483] shadow-[0_12px_32px_rgba(0,0,0,0.58)] backdrop-blur-xl transition-all duration-200 hover:scale-105 hover:border-[#D4B483] hover:bg-[#D4B483] hover:text-[#0B0F0D]"
      aria-expanded={open}
      aria-controls={opened ? panelId : undefined}
      onClick={() => { if (open) close(); else { setOpened(true); setOpen(true); } }}
    >
      <Icon name="support_agent" className="text-[22px]" />
    </button>
    </div>
  </div>;
}

function FirstMessage({ onSent }: { onSent: (id: string) => void }) {
  const [text, setText] = useState('');
  const key = useRef(crypto.randomUUID());
  const send = useAction([chatKeys.all]);
  return <form className="p-4 space-y-3" onSubmit={(event) => {
    event.preventDefault();
    if (!text.trim() || send.isPending) return;
    send.mutate(async () => {
      const result = await startConversation({ kind: 'SUPPORT', text: text.trim(), startKey: key.current });
      onSent(result.header.id);
    });
  }}>
    <label className="nx-label">Tin nhắn cho nhân viên<textarea className="nx-input" value={text} onChange={(event) => { key.current = crypto.randomUUID(); setText(event.target.value); }} maxLength={1000} rows={3} disabled={send.isPending} required /></label>
    <ErrorMessage error={send.error} />
    <div className="flex justify-end"><button type="submit" className="nx-btn" disabled={send.isPending || !text.trim()}>{send.isPending ? 'Đang gửi…' : 'Gửi'}</button></div>
  </form>;
}
