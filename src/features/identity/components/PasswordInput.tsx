import { useState } from 'react';
import { AuthField } from './AuthField';
import { authInputClass } from '../authStyles';
import { PASSWORD_MAX, STRENGTH, passwordChecks, passwordStrength } from '../validation';
import { Icon } from '../../../shared/ui/Icon';

interface PasswordInputProps {
  id: string; name: string; label: string; value: string; error?: string | null; autoComplete: 'new-password' | 'current-password';
  onChange: (value: string) => void; onBlur?: () => void; hint?: string; shown?: boolean; onToggle?: (shown: boolean) => void; maxLength?: number;
}

/** Password field with its own show/hide switch; pass `shown`/`onToggle` to make several fields reveal together (password + confirmation). */
export function PasswordInput({ id, name, label, value, error, autoComplete, onChange, onBlur, hint, shown, onToggle, maxLength = PASSWORD_MAX + 16 }: PasswordInputProps) {
  const [own, setOwn] = useState(false);
  const visible = shown ?? own;
  const toggle = () => (onToggle ?? setOwn)(!visible);
  return <AuthField id={id} label={label} icon="lock" error={error} hint={hint} trailing={
    <button type="button" onClick={toggle} aria-pressed={visible} aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 grid place-items-center rounded-md text-on-surface-variant hover:text-on-surface">
      <Icon name={visible ? 'visibility_off' : 'visibility'} className="text-[20px]" />
    </button>}>
    <input id={id} name={name} type={visible ? 'text' : 'password'} value={value} maxLength={maxLength} autoComplete={autoComplete} spellCheck={false} autoCapitalize="none"
      onChange={(e) => onChange(e.target.value)} onBlur={onBlur} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} className={authInputClass(!!error, true)} />
  </AuthField>;
}

/** Strength bar plus the rules behind it. Only length and "not trivially guessable" are required; the rest are advice, as NIST 800-63B recommends. */
export function PasswordStrength({ password, personal = [] }: { password: string; personal?: readonly string[] }) {
  const score = passwordStrength(password, personal);
  const checks = passwordChecks(password, personal);
  const tone = score >= 3 ? 'bg-tertiary' : score >= 2 ? 'bg-primary' : 'bg-error';
  return <div className="rounded-lg bg-surface-container-lowest p-3 flex flex-col gap-2" data-testid="password-strength">
    <div className="flex items-center justify-between font-label-sm text-label-sm"><span className="text-on-surface-variant">Độ mạnh mật khẩu</span>
      <span className={score >= 3 ? 'text-tertiary font-semibold' : 'text-on-surface-variant font-semibold'} role="status">{password ? STRENGTH[score] : 'Chưa nhập'}</span></div>
    <div className="flex gap-1 h-1.5" aria-hidden="true">{[1, 2, 3, 4].map((n) => <span key={n} className={`flex-1 rounded-full transition-colors duration-300 ${password && score >= n ? tone : 'bg-surface-bright'}`} />)}</div>
    <ul className="grid gap-1 font-body-sm text-body-sm">{checks.map((c) => <li key={c.id} className={`flex items-start gap-1.5 ${c.ok ? 'text-tertiary' : 'text-on-surface-variant'}`}>
      <Icon name={c.ok ? 'check_circle' : c.required ? 'radio_button_unchecked' : 'circle'} className="text-[16px] mt-0.5" /><span>{c.label}<span className="sr-only">{c.ok ? ' — đạt' : c.required ? ' — chưa đạt, bắt buộc' : ' — gợi ý'}</span></span></li>)}</ul>
  </div>;
}
