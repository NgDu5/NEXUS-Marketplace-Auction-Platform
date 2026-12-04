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

/** Strength bar plus dynamic missing requirements. Only missing rules are shown to avoid cluttering. */
export function PasswordStrength({ password, personal = [] }: { password: string; personal?: readonly string[] }) {
  const score = passwordStrength(password, personal);
  const checks = passwordChecks(password, personal);
  const tone = score >= 3 ? 'bg-tertiary' : score >= 2 ? 'bg-primary' : 'bg-error';

  // Compute specific missing items when user is typing
  const missingItems: string[] = [];
  if (password) {
    if (password.length < 12) {
      missingItems.push(`Cần thêm ít nhất ${12 - password.length} ký tự (tối thiểu 12 ký tự)`);
    } else if (password.length > PASSWORD_MAX) {
      missingItems.push(`Đã vượt quá độ dài tối đa (${PASSWORD_MAX} ký tự)`);
    }
    if (!/\p{Lu}/u.test(password)) {
      missingItems.push('Thiếu ít nhất 1 chữ in hoa (A-Z)');
    }
    if (!/\p{Ll}/u.test(password)) {
      missingItems.push('Thiếu ít nhất 1 chữ thường (a-z)');
    }
    if (!/\d/.test(password) && !/[^\p{L}\p{N}]/u.test(password)) {
      missingItems.push('Thiếu số hoặc ký tự đặc biệt (!@#$...)');
    }
    const failedPersonal = checks.find((c) => c.id === 'personal' && !c.ok);
    if (failedPersonal) {
      missingItems.push('Không được chứa tên hoặc email của bạn');
    }
    const failedCommon = checks.find((c) => c.id === 'common' && !c.ok);
    if (failedCommon) {
      missingItems.push('Mật khẩu quá dễ đoán (tránh dãy số hoặc ký tự lặp)');
    }
  }

  const allPassed = password.length > 0 && missingItems.length === 0;

  return (
    <div className="rounded-lg bg-surface-container-lowest p-3 flex flex-col gap-2" data-testid="password-strength">
      <div className="flex items-center justify-between font-label-sm text-label-sm">
        <span className="text-on-surface-variant">Độ mạnh mật khẩu</span>
        <span className={score >= 3 ? 'text-tertiary font-semibold' : 'text-on-surface-variant font-semibold'} role="status">
          {password ? STRENGTH[score] : 'Chưa nhập'}
        </span>
      </div>
      <div className="flex gap-1 h-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <span
            key={n}
            className={`flex-1 rounded-full transition-colors duration-300 ${password && score >= n ? tone : 'bg-surface-bright'}`}
          />
        ))}
      </div>

      {!password ? (
        <ul className="grid gap-1 font-body-sm text-body-sm text-on-surface-variant">
          <li className="flex items-center gap-1.5">
            <Icon name="circle" className="text-[12px] text-outline" />
            <span>Dài 12–64 ký tự (kết hợp chữ hoa, thường, số hoặc ký tự đặc biệt)</span>
          </li>
        </ul>
      ) : allPassed ? (
        <div className="flex items-center gap-1.5 text-tertiary font-body-sm text-body-sm font-medium">
          <Icon name="check_circle" className="text-[18px]" />
          <span>Mật khẩu đã đạt đầy đủ tiêu chuẩn!</span>
          <span className="sr-only">Dài 12–64 ký tự — đạt</span>
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-amber-500 flex items-center gap-1">
            <Icon name="info" className="text-[14px]" />
            Cần bổ sung thêm:
          </span>
          <ul className="grid gap-1 font-body-sm text-body-sm">
            {missingItems.map((item, idx) => (
              <li key={idx} className="flex items-start gap-1.5 text-error">
                <Icon name="radio_button_unchecked" className="text-[14px] mt-1 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
