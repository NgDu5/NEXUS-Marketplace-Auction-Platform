import { useEffect, useRef } from 'react';
import type { ClipboardEvent, KeyboardEvent } from 'react';

interface OtpInputProps {
  value: string; onChange: (value: string) => void; onComplete?: (value: string) => void;
  length?: number; disabled?: boolean; invalid?: boolean; focusKey?: number; describedBy?: string;
}

const digitsOnly = (text: string) => text.replace(/\D/g, '');

/** One box per digit. Typing moves on, Backspace moves back, arrows/Home/End navigate, and a pasted or auto-filled code (SMS/e-mail suggestion) spreads over the boxes. */
export function OtpInput({ value, onChange, onComplete, length = 6, disabled, invalid, focusKey = 0, describedBy }: OtpInputProps) {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const focusAt = (index: number) => { const box = boxes.current[Math.max(0, Math.min(length - 1, index))]; box?.focus(); box?.select(); };
  useEffect(() => { boxes.current[0]?.focus(); }, [focusKey]);

  const apply = (next: string, focusIndex: number) => {
    const clean = digitsOnly(next).slice(0, length);
    onChange(clean);
    if (clean.length === length) onComplete?.(clean);
    else focusAt(focusIndex);
  };

  const typed = (index: number, raw: string) => {
    const incoming = digitsOnly(raw);
    if (!incoming) { onChange(value.slice(0, index) + value.slice(index + 1)); return; }
    const merged = (value.slice(0, index) + incoming + value.slice(index + 1)).slice(0, length);
    apply(merged, index + incoming.length);
  };

  const keyed = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !value[index]) { e.preventDefault(); onChange(value.slice(0, Math.max(0, index - 1))); focusAt(index - 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); focusAt(index - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); focusAt(index + 1); }
    else if (e.key === 'Home') { e.preventDefault(); focusAt(0); }
    else if (e.key === 'End') { e.preventDefault(); focusAt(length - 1); }
  };

  const pasted = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    apply(digitsOnly(e.clipboardData.getData('text')), length - 1);
  };

  return <div role="group" aria-label={`Mã xác minh gồm ${length} chữ số`} aria-describedby={describedBy} className="flex justify-center gap-2 sm:gap-3">
    {Array.from({ length }, (_, i) => <input key={i} ref={(el) => { boxes.current[i] = el; }} value={value[i] ?? ''} inputMode="numeric" pattern="[0-9]*" autoComplete={i === 0 ? 'one-time-code' : 'off'}
      aria-label={`Chữ số ${i + 1} trên ${length}`} aria-invalid={invalid || undefined} disabled={disabled} onChange={(e) => typed(i, e.target.value)} onKeyDown={(e) => keyed(i, e)} onPaste={pasted} onFocus={(e) => e.target.select()}
      className={`nx-auth-field flex-1 min-w-0 max-w-14 h-12 sm:h-14 rounded-lg bg-surface-container-high text-center text-on-surface font-headline-sm text-headline-sm tabular-nums caret-primary transition-shadow focus:outline-none focus:ring-2 ${invalid ? 'ring-1 ring-error focus:ring-error' : 'focus:ring-primary'} disabled:opacity-60`} />)}
  </div>;
}
