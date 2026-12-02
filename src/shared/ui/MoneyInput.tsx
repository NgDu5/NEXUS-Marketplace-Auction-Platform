import { useEffect, useId, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';

export const MAX_MONEY_AMOUNT = 100_000_000;
export const MAX_BUY_NOW_AMOUNT = 130_000_000;

const dotted = (digits: string) => (digits ? new Intl.NumberFormat('vi-VN').format(BigInt(digits)) : '');
const onlyDigits = (raw: string) => raw.replace(/\D/g, '');
const cleanDigits = (raw: string, maxDigits: number) => onlyDigits(raw).slice(0, maxDigits);

type Selection = { start: number; end: number };

type Props = Omit<ComponentPropsWithoutRef<'input'>, 'value' | 'defaultValue' | 'onChange' | 'type'> & {
  value?: string | number | null;
  defaultValue?: string | number | null;
  /** The amount as plain digits, each time it changes. */
  onValue?: (digits: string) => void;
  maxDigits?: number;
  /** Maximum allowed numeric amount checked on Enter/blur; defaults to 100.000.000 ₫ (pass null to disable numeric cap). */
  maxAmount?: number | null;
  /** Optional unit label rendered on the trailing edge when the live dot preview pill is hidden. */
  unit?: string;
  'data-testid'?: string;
};

/**
 * An amount in VND that keeps plain editable digits while focused (avoiding browser/IME cursor collisions),
 * caps input length at `maxDigits` (default 9) with a warning shake on extra digits,
 * and checks `maxAmount` (default 100.000.000 ₫) on Enter or blur with a red border + shake warning.
 */
export function MoneyInput({
  value,
  defaultValue,
  onValue,
  maxDigits = 9,
  maxAmount = MAX_MONEY_AMOUNT,
  unit,
  className,
  autoComplete = 'off',
  onFocus,
  onBlur,
  onKeyDown,
  onCompositionStart,
  onCompositionUpdate,
  onCompositionEnd,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  'data-testid': testId,
  ...props
}: Props) {
  const limitErrId = useId();
  const propDigits = value !== undefined ? cleanDigits(String(value ?? ''), maxDigits) : undefined;
  const [focused, setFocused] = useState(false);
  const [digitOverflow, setDigitOverflow] = useState(0);
  const [overMax, setOverMax] = useState(false);
  const [shakeSeq, setShakeSeq] = useState(0);
  const [state, setState] = useState(() => ({
    text: dotted(cleanDigits(String(value ?? defaultValue ?? ''), maxDigits)),
    tick: 0,
  }));
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const composingRef = useRef(false);
  const focusedRef = useRef(false);
  const selectionRef = useRef<Selection | null>(null);

  const isOverAmount = (digits: string) => maxAmount !== null && digits !== '' && BigInt(digits) > BigInt(maxAmount);

  const displayText = focused || propDigits === undefined ? state.text : dotted(propDigits);
  const displayDigits = cleanDigits(displayText, maxDigits);

  useLayoutEffect(() => {
    const el = inputRef.current;
    if (el && !composingRef.current && el.value !== displayText) {
      el.value = displayText;
    }
    const pending = selectionRef.current;
    if (!pending) return;
    selectionRef.current = null;
    if (el && document.activeElement === el) {
      el.setSelectionRange(pending.start, pending.end);
    }
  }, [displayText, state]);

  useEffect(() => {
    const el = boxRef.current;
    if (shakeSeq === 0) {
      el?.classList.remove('nx-shake');
      return;
    }
    if (!el) return;
    el.classList.remove('nx-shake');
    void el.offsetWidth;
    el.classList.add('nx-shake');
    const timer = window.setTimeout(() => {
      boxRef.current?.classList.remove('nx-shake');
    }, 450);
    return () => window.clearTimeout(timer);
  }, [shakeSeq]);

  useEffect(() => {
    if (digitOverflow === 0) return;
    const timer = window.setTimeout(() => setDigitOverflow(0), 2400);
    return () => window.clearTimeout(timer);
  }, [digitOverflow]);

  const applyClean = (raw: string, rawCaret: number | null) => {
    const rawAllDigits = onlyDigits(raw);
    const prevText = focusedRef.current || propDigits === undefined ? state.text : dotted(propDigits);
    const prevDigits = cleanDigits(prevText, maxDigits);

    if (rawAllDigits.length > maxDigits && raw.length >= prevText.length) {
      setDigitOverflow((n) => n + 1);
      setShakeSeq((n) => n + 1);
      if (prevDigits.length >= maxDigits) {
        if (focusedRef.current && rawCaret !== null) {
          const inserted = Math.max(0, raw.length - prevText.length);
          const caret = Math.max(0, Math.min(rawCaret - inserted, prevText.length));
          selectionRef.current = { start: caret, end: caret };
        } else {
          selectionRef.current = null;
        }
        setState((prev) => ({ text: prevText, tick: prev.tick + 1 }));
        return;
      }
    } else {
      setDigitOverflow(0);
    }

    const nextDigits = rawAllDigits.slice(0, maxDigits);
    setOverMax((prev) => prev && isOverAmount(nextDigits));

    const nextText = focusedRef.current ? nextDigits : dotted(nextDigits);
    if (raw !== nextText && focusedRef.current && rawCaret !== null) {
      const digitsBefore = cleanDigits(raw.slice(0, rawCaret), maxDigits).length;
      const caret = Math.min(digitsBefore, nextText.length);
      selectionRef.current = { start: caret, end: caret };
    } else {
      selectionRef.current = null;
    }
    onValue?.(nextDigits);
    setState((prev) => {
      if (prev.text === nextText) {
        return raw !== nextText ? { text: nextText, tick: prev.tick + 1 } : prev;
      }
      return { text: nextText, tick: prev.tick };
    });
  };

  const formatted = dotted(displayDigits);
  const preview = focused && formatted.includes('.') ? `${formatted} ₫` : '';
  const overDigits = digitOverflow > 0;
  const overLimit = overMax && isOverAmount(displayDigits);
  const limitHit = overDigits || overLimit;
  const externalInvalid = ariaInvalid === true || ariaInvalid === 'true';
  const hasError = limitHit || externalInvalid;
  const errorText = overDigits
    ? `Chỉ nhập tối đa ${maxDigits} chữ số.`
    : overLimit && maxAmount !== null
      ? `Giá trị tối đa ${dotted(String(maxAmount))} ₫.`
      : '';
  const showLimitText = Boolean(errorText) && !externalInvalid;
  const padRight = preview ? 'pr-28 sm:pr-32' : unit ? 'pr-9' : '';
  const describedBy = [ariaDescribedBy, showLimitText ? limitErrId : ''].filter(Boolean).join(' ') || undefined;

  return (
    <>
      <div ref={boxRef} className="relative">
        <input
          {...props}
          ref={inputRef}
          type="text"
          inputMode="numeric"
          autoComplete={autoComplete}
          data-testid={testId}
          data-limit-exceeded={limitHit ? (overDigits ? 'digits' : 'amount') : undefined}
          aria-invalid={hasError ? true : undefined}
          aria-describedby={describedBy}
          className={[className, padRight, hasError ? '!border-red-500 focus:!border-red-500 ring-2 ring-red-500/35' : ''].filter(Boolean).join(' ')}
          value={displayText}
          onFocus={(e) => {
            onFocus?.(e);
            focusedRef.current = true;
            setFocused(true);
            const el = e.currentTarget;
            const plain = cleanDigits(el.value, maxDigits);
            const selAll = el.selectionStart === 0 && el.selectionEnd === el.value.length && el.value.length > 0;
            selectionRef.current = selAll && plain ? { start: 0, end: plain.length } : null;
            setState((prev) => (prev.text === plain ? prev : { text: plain, tick: prev.tick }));
          }}
          onBlur={(e) => {
            onBlur?.(e);
            composingRef.current = false;
            focusedRef.current = false;
            setFocused(false);
            setDigitOverflow(0);
            selectionRef.current = null;
            const plain = cleanDigits(e.currentTarget.value, maxDigits);
            const nextText = dotted(plain);
            onValue?.(plain);
            setState((prev) => (prev.text === nextText ? prev : { text: nextText, tick: prev.tick }));
            if (isOverAmount(plain)) {
              setOverMax(true);
              setShakeSeq((n) => n + 1);
            } else {
              setOverMax(false);
            }
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            const composing = composingRef.current || Boolean((e.nativeEvent as { isComposing?: boolean }).isComposing);
            if (e.key === 'Enter' && !composing) {
              const plain = cleanDigits(e.currentTarget.value, maxDigits);
              if (isOverAmount(plain)) {
                e.preventDefault();
                setDigitOverflow(0);
                setOverMax(true);
                setShakeSeq((n) => n + 1);
              } else {
                setOverMax(false);
              }
            }
          }}
          onCompositionStart={(e) => {
            composingRef.current = true;
            onCompositionStart?.(e);
          }}
          onCompositionUpdate={(e) => {
            composingRef.current = true;
            onCompositionUpdate?.(e);
          }}
          onCompositionEnd={(e) => {
            composingRef.current = false;
            onCompositionEnd?.(e);
            applyClean(e.currentTarget.value, e.currentTarget.selectionStart);
          }}
          onChange={(e) => {
            const composing = composingRef.current || Boolean((e.nativeEvent as { isComposing?: boolean }).isComposing);
            if (composing) {
              selectionRef.current = null;
              const raw = e.target.value;
              setState((prev) => (prev.text === raw ? prev : { text: raw, tick: prev.tick }));
              onValue?.(cleanDigits(raw, maxDigits));
              return;
            }
            applyClean(e.target.value, e.target.selectionStart);
          }}
        />
        {preview ? (
          <span
            aria-hidden="true"
            data-testid={testId ? `${testId}-preview` : undefined}
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-primary/25 bg-surface-container-highest/90 px-2 py-0.5 font-label-sm text-xs text-primary tabular-nums"
          >
            {preview}
          </span>
        ) : unit ? (
          <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-outline">
            {unit}
          </span>
        ) : null}
      </div>
      {showLimitText && (
        <span
          id={limitErrId}
          role="alert"
          data-testid={testId ? `${testId}-limit-error` : undefined}
          className="font-body-sm text-body-sm text-red-400"
        >
          {errorText}
        </span>
      )}
    </>
  );
}
