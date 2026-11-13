import { describe, expect, it } from 'vitest';
import { isTooCommon, normalizePhone, passwordChecks, passwordStrength, validateConfirm, validateEmail, validateFullName, validatePassword, validatePhone } from './validation';

describe('full name', () => {
  it('accepts Vietnamese names with diacritics, apostrophes and hyphens', () => {
    for (const ok of ['Nguyễn Hoàng An', 'Trần Thị Bích Ngọc', "O'Brien", 'Lê  Văn-Tám', 'Đặng Thuỳ Linh', 'An']) expect(validateFullName(ok), ok).toBeNull();
  });
  it('refuses empty, one character, digits and symbols with a Vietnamese reason', () => {
    expect(validateFullName('   ')).toMatch(/nhập họ và tên/);
    expect(validateFullName('A')).toMatch(/ít nhất 2/);
    expect(validateFullName('An 2')).toMatch(/chỉ gồm chữ cái/);
    expect(validateFullName('An@#')).toMatch(/chỉ gồm chữ cái/);
    expect(validateFullName('a'.repeat(101))).toMatch(/tối đa 100/);
  });
});

describe('e-mail', () => {
  it('accepts ordinary addresses and ignores surrounding blanks and case', () => {
    expect(validateEmail('  Ten.Moi+shop@Vidu.vn ')).toBeNull();
  });
  it('refuses the usual typos', () => {
    for (const bad of ['', 'ten', 'ten@', 'ten@vidu', '@vidu.vn', 'te n@vidu.vn']) expect(validateEmail(bad), bad).not.toBeNull();
  });
});

describe('Vietnamese phone number', () => {
  it('normalises the ways people type it', () => {
    expect(normalizePhone('0901 234 567')).toBe('0901234567');
    expect(normalizePhone('0901.234.567')).toBe('0901234567');
    expect(normalizePhone('+84 901 234 567')).toBe('0901234567');
    expect(normalizePhone('84901234567')).toBe('0901234567');
  });
  it('needs exactly ten digits starting with 0', () => {
    expect(validatePhone('0901234567')).toBeNull();
    for (const bad of ['', '901234567', '09012345678', '0901 23', 'abcdefghij', '1901234567']) expect(validatePhone(bad), bad).not.toBeNull();
  });
});

describe('password', () => {
  it('requires 12–64 characters and at most 72 bytes', () => {
    expect(validatePassword('')).toMatch(/nhập mật khẩu/);
    expect(validatePassword('Ngan-Qua1!')).toMatch(/ít nhất 12 ký tự \(hiện có 10\)/);
    expect(validatePassword('x7#Qm'.repeat(13))).toMatch(/tối đa 64/);
    expect(validatePassword('ệ'.repeat(30))).toMatch(/72 byte/);
    expect(validatePassword('Cà phê sữa đá 2026!')).toBeNull();
  });
  it('refuses trivially guessable passwords even when long enough, but asks for no character classes', () => {
    for (const bad of ['aaaaaaaaaaaa', '123456789012', 'abcdefghijkl', 'password1234', '210987654321']) expect(isTooCommon(bad), bad).toBe(true);
    expect(validatePassword('123456789012')).toMatch(/quá dễ đoán/);
    expect(validatePassword('mot cum tu rat dai va rieng')).toBeNull();
  });
  it('does not let the password be built from the name or e-mail', () => {
    expect(validatePassword('nguyenhoangan-2026', ['Nguyễn Hoàng An', 'an@vidu.vn'])).toMatch(/tên hoặc email/);
    expect(validatePassword('ca phe sua da nong 2026', ['Nguyễn Hoàng An', 'an@vidu.vn'])).toBeNull();
    expect(validatePassword('hoang-hoang-hoang-9', ['Nguyễn Hoàng An'])).toMatch(/tên hoặc email/);
    expect(validatePassword('mua-sam-tai-vidu-2026', ['ten@vidu.vn'])).toMatch(/tên hoặc email/);
  });
  it('shows the rules as a checklist where only length and guessability are required', () => {
    const checks = passwordChecks('short');
    expect(checks.filter((c) => c.required).map((c) => c.id)).toEqual(['length', 'common']);
    expect(checks.find((c) => c.id === 'length')?.ok).toBe(false);
    expect(passwordChecks('Cà phê sữa đá 2026!').every((c) => c.ok)).toBe(true);
  });
  it('rates length above variety', () => {
    expect(passwordStrength('')).toBe(0);
    expect(passwordStrength('short')).toBe(0);
    expect(passwordStrength('aaaaaaaaaaaa')).toBeLessThanOrEqual(1);
    expect(passwordStrength('mot cum tu kha dai')).toBeGreaterThanOrEqual(3);
    expect(passwordStrength('Cà phê sữa đá nóng 2026!')).toBe(4);
    expect(passwordStrength('ngan nhung du12')).toBeLessThan(passwordStrength('mot cum tu rat dai va rieng tu'));
  });
  it('confirms by comparison', () => {
    expect(validateConfirm('', 'abc')).toMatch(/nhập lại/);
    expect(validateConfirm('abd', 'abc')).toMatch(/chưa khớp/);
    expect(validateConfirm('abc', 'abc')).toBeNull();
  });
});
