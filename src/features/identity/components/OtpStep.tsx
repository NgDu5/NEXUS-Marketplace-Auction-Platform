import { useState } from 'react';
import { resendCode } from '../api';
import { clock, useSecondsLeft } from '../countdown';
import { OtpInput } from './OtpInput';
import { SubmitButton } from './AuthField';
import type { OtpChallenge } from '../types';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

/** Remounted (by key) for every code that is sent, so each starts its own countdowns from the server's figures. */
function Timers({ challenge, resending, onResend }: { challenge: OtpChallenge; resending: boolean; onResend: () => void }) {
  const toExpiry = useSecondsLeft(challenge.expiresInSeconds);
  const toResend = useSecondsLeft(challenge.resendInSeconds);
  return <div className="flex flex-col items-center gap-1 font-body-sm text-body-sm text-on-surface-variant">
    <p role="timer" aria-live="off">{toExpiry > 0 ? <>Mã hết hạn sau <span className="tabular-nums text-on-surface">{clock(toExpiry)}</span></> : <span className="text-error">Mã đã hết hạn. Hãy gửi lại mã mới.</span>}</p>
    {challenge.resendsLeft === 0
      ? <p>Bạn đã dùng hết lượt gửi lại. Hãy quay lại và bắt đầu lại.</p>
      : <p>Chưa nhận được mã?{' '}<button type="button" onClick={onResend} disabled={toResend > 0 || resending} className="font-label-md text-label-md text-primary hover:underline disabled:text-outline disabled:no-underline disabled:cursor-not-allowed">
        {resending ? 'Đang gửi…' : toResend > 0 ? `Gửi lại mã sau ${toResend}s` : 'Gửi lại mã'}</button></p>}
    {challenge.resendsLeft > 0 && challenge.resendsLeft <= 2 && <p className="text-outline">Còn {challenge.resendsLeft} lần gửi lại.</p>}
  </div>;
}

interface OtpStepProps {
  challenge: OtpChallenge; title: string; intro: string; submitLabel: string; busyLabel?: string;
  onVerify: (code: string) => Promise<void>; onBack: () => void; backLabel: string;
}

/** The "enter the 6-digit code we e-mailed you" step shared by sign-up, sign-in and password recovery. */
export function OtpStep({ challenge: first, title, intro, submitLabel, busyLabel = 'Đang xác minh…', onVerify, onBack, backLabel }: OtpStepProps) {
  const [challenge, setChallenge] = useState(first);
  const [generation, setGeneration] = useState(0);
  const [code, setCode] = useState('');
  const [error, setError] = useState<Error | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [focusKey, setFocusKey] = useState(0);
  const length = challenge.codeLength;

  const verify = async (value: string) => {
    if (busy || value.length !== length) return;
    setBusy(true); setError(null); setNotice(null);
    try { await onVerify(value); } catch (e) { setError(e as Error); setCode(''); setFocusKey((k) => k + 1); } finally { setBusy(false); }
  };

  const resend = async () => {
    setResending(true); setError(null);
    try {
      const next = await resendCode(challenge.challengeId);
      setChallenge(next); setGeneration((g) => g + 1); setCode(''); setFocusKey((k) => k + 1);
      setNotice(`Đã gửi mã mới tới ${next.maskedEmail}. Mã cũ không còn dùng được.`);
    } catch (e) { setError(e as Error); } finally { setResending(false); }
  };

  return <form className="flex flex-col gap-5" data-testid="otp-step" onSubmit={(e) => { e.preventDefault(); void verify(code); }}>
    <div className="flex flex-col items-center text-center gap-2">
      <span className="w-12 h-12 grid place-items-center rounded-full bg-primary/10 text-primary"><Icon name="mark_email_read" className="text-[28px]" /></span>
      <h1 className="font-headline-md text-headline-md text-on-surface" id="otp-title">{title}</h1>
      <p id="otp-intro" className="font-body-md text-body-md text-on-surface-variant max-w-sm">{intro} <strong className="text-on-surface break-all">{challenge.maskedEmail}</strong>. Nhập mã gồm {length} số bên dưới.</p>
    </div>
    <OtpInput value={code} onChange={setCode} onComplete={(v) => void verify(v)} length={length} disabled={busy} invalid={!!error} focusKey={focusKey} describedBy="otp-intro" />
    <div aria-live="polite">{notice && <p className="text-center font-body-sm text-body-sm text-tertiary" role="status">{notice}</p>}</div>
    <ErrorMessage error={error} />
    <SubmitButton busy={busy} busyLabel={busyLabel}>{submitLabel}</SubmitButton>
    <Timers key={generation} challenge={challenge} resending={resending} onResend={() => void resend()} />
    <button type="button" onClick={onBack} className="self-center inline-flex items-center gap-1 font-label-md text-label-md text-on-surface-variant hover:text-on-surface"><Icon name="arrow_back" className="text-[18px]" />{backLabel}</button>
  </form>;
}
