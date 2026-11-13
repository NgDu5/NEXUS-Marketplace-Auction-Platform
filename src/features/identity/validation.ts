export const NAME_MAX = 100;
export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 64;
const BCRYPT_BYTES = 72;

const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^0\d{9}$/;

export const normalizeName = (value: string) => value.trim().replace(/\s+/g, ' ');

/** Accepts the ways people actually type a number (0901 234 567, 0901.234.567, +84 901 234 567) and returns the form the server stores. */
export function normalizePhone(value: string): string {
  const digits = value.replace(/[\s.\-()]/g, '');
  const international = /^(\+84|84)(\d{9})$/.exec(digits);
  return international ? '0' + international[2] : digits;
}

export const normalizeEmail = (value: string) => value.trim().toLowerCase();

export function validateFullName(value: string): string | null {
  const name = normalizeName(value);
  if (!name) return 'Vui lòng nhập họ và tên.';
  if (name.length < 2) return 'Họ và tên cần ít nhất 2 ký tự.';
  if (name.length > NAME_MAX) return `Họ và tên tối đa ${NAME_MAX} ký tự.`;
  if (!NAME_PATTERN.test(name)) return 'Họ và tên chỉ gồm chữ cái, khoảng trắng, dấu chấm, dấu nháy hoặc gạch nối.';
  return null;
}

export function validateEmail(value: string): string | null {
  const email = normalizeEmail(value);
  if (!email) return 'Vui lòng nhập email.';
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return 'Email chưa đúng định dạng, ví dụ ten@vidu.vn.';
  return null;
}

export function validatePhone(value: string): string | null {
  const phone = normalizePhone(value);
  if (!phone) return 'Vui lòng nhập số điện thoại.';
  if (!PHONE_PATTERN.test(phone)) return 'Số điện thoại gồm 10 số và bắt đầu bằng 0, ví dụ 0901234567.';
  return null;
}

export const utf8Bytes = (value: string) => new TextEncoder().encode(value).length;

const COMMON = new Set(['password1234', 'password12345', 'passw0rd1234', 'qwertyuiop12', 'qwerty123456', 'iloveyou1234', 'admin1234567', 'welcome12345', 'letmein12345', 'nexus1234567', 'matkhau12345', 'matkhau123456']);

/** Trivially guessable even at 12+ characters: one repeated character, a run of digits or letters, or a well-known password. */
export function isTooCommon(password: string): boolean {
  const lower = password.toLowerCase();
  if (COMMON.has(lower) || /^(.)\1+$/.test(password)) return true;
  const code = (index: number) => lower.charCodeAt(index);
  const digits = /^\d+$/.test(lower);
  const step = (index: number) => (digits ? (code(index) - code(index - 1) + 10) % 10 : code(index) - code(index - 1));
  let up = true, down = true;
  for (let i = 1; i < lower.length; i++) { const d = step(i); if (d !== 1) up = false; if (d !== (digits ? 9 : -1)) down = false; }
  return lower.length > 0 && (up || down);
}

export interface PasswordCheck { id: string; label: string; ok: boolean; required: boolean }

/** Personal details a password should not be built from (NIST 800-63B asks to refuse context-specific words). */
const fold = (text: string) => text.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/\p{M}/gu, '');
const personalWords = (personal: readonly string[]) => personal.flatMap((p) => fold(p).split(/[\s@._-]+/)).filter((w) => w.length >= 4);

export function passwordChecks(password: string, personal: readonly string[] = []): PasswordCheck[] {
  const lower = fold(password);
  return [
    { id: 'length', label: `Dài ${PASSWORD_MIN}–${PASSWORD_MAX} ký tự`, ok: password.length >= PASSWORD_MIN && password.length <= PASSWORD_MAX && utf8Bytes(password) <= BCRYPT_BYTES, required: true },
    { id: 'common', label: 'Không phải mật khẩu quá dễ đoán (123456789012, aaaaaaaaaaaa…)', ok: password.length > 0 && !isTooCommon(password), required: true },
    { id: 'personal', label: 'Không chứa tên hoặc email của bạn', ok: password.length > 0 && !personalWords(personal).some((w) => lower.includes(w)), required: false },
    { id: 'case', label: 'Nên có cả chữ hoa và chữ thường', ok: /\p{Lu}/u.test(password) && /\p{Ll}/u.test(password), required: false },
    { id: 'mix', label: 'Nên có số hoặc ký tự đặc biệt', ok: /\d/.test(password) || /[^\p{L}\p{N}]/u.test(password), required: false },
  ];
}

export function validatePassword(password: string, personal: readonly string[] = []): string | null {
  if (!password) return 'Vui lòng nhập mật khẩu.';
  if (password.length < PASSWORD_MIN) return `Mật khẩu cần ít nhất ${PASSWORD_MIN} ký tự (hiện có ${password.length}).`;
  if (password.length > PASSWORD_MAX) return `Mật khẩu tối đa ${PASSWORD_MAX} ký tự.`;
  if (utf8Bytes(password) > BCRYPT_BYTES) return 'Mật khẩu quá dài khi mã hóa (tối đa 72 byte); hãy bớt ký tự có dấu hoặc biểu tượng.';
  if (isTooCommon(password)) return 'Mật khẩu này quá dễ đoán. Hãy dùng một cụm từ riêng của bạn, dài hơn.';
  const failedPersonal = passwordChecks(password, personal).find((c) => c.id === 'personal' && !c.ok);
  if (failedPersonal) return 'Mật khẩu không nên chứa tên hoặc email của bạn.';
  return null;
}

export const validateConfirm = (confirm: string, password: string): string | null => (!confirm ? 'Vui lòng nhập lại mật khẩu.' : confirm !== password ? 'Mật khẩu nhập lại chưa khớp.' : null);

export const STRENGTH = ['Rất yếu', 'Yếu', 'Trung bình', 'Khá', 'Mạnh'] as const;

/** 0–4. Length carries most of the weight (NIST 800-63B / OWASP ASVS favour length over character classes); variety adds a little; a failed required rule caps the bar at "yếu". */
export function passwordStrength(password: string, personal: readonly string[] = []): number {
  if (!password) return 0;
  const checks = passwordChecks(password, personal);
  if (checks.some((c) => c.required && !c.ok)) return password.length < 8 ? 0 : 1;
  let score = 2;
  if (password.length >= 16) score += 1;
  if (password.length >= 20 || (checks.find((c) => c.id === 'case')?.ok && checks.find((c) => c.id === 'mix')?.ok && password.length >= 14)) score += 1;
  if (checks.some((c) => c.id === 'personal' && !c.ok)) score = Math.min(score, 2);
  return Math.min(4, score);
}
