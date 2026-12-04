// The same rules as the server's VietnamAddress: the form says what is wrong before anything is sent. The server decides.
const MOBILE = /^0[35789]\d{8}$/;
const NAME = /^(?=.*\p{L})[\p{L}\p{M}0-9 .,'()-]{2,150}$/u;
const STREET_CHARACTERS = /^[\p{L}\p{M}0-9 .,/\\\-–#()'":;+&º°]+$/u;
const REPEATED_LETTER = /(\p{L})\1{3,}/iu;
const PLACE_WORD = /(?:^|[ ,./-])(duong|pho|ngo|ngach|hem|kiet|thon|ap|xom|to|khu|kp|doi|cum|khom|day|ban|lang|buon|soc|chung cu|toa|nha|so|lo|can|tang|lau|block|dai lo|quoc lo|tinh lo|ql|tl|ktx|ky tuc|truong|cong ty|benh vien|trung tam|kho|cua hang|cho|xa|thi tran)(?=$|[ ,./-])/;

const plain = (value: string) => value.normalize('NFD').replace(/\p{M}+/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

export function phoneProblem(phone: string): string | null {
  return MOBILE.test(phone.trim()) ? null : 'Số điện thoại cần đủ 10 số di động Việt Nam, bắt đầu bằng 03, 05, 07, 08 hoặc 09.';
}

export function nameProblem(name: string): string | null {
  const value = name.trim();
  return NAME.test(value) && !REPEATED_LETTER.test(value) ? null : 'Họ tên chưa hợp lệ: nhập tên người thật, không dùng ký hiệu đặc biệt.';
}

export function streetProblem(street: string): string | null {
  const value = street.trim().replace(/\s+/g, ' ');
  if (value.length < 5 || value.length > 200) return 'Số nhà, tên đường cần 5–200 ký tự.';
  if (!STREET_CHARACTERS.test(value)) return 'Địa chỉ chỉ gồm chữ, số và các dấu , . / - # ( ).';
  if (!/\p{L}/u.test(value)) return 'Địa chỉ phải có tên đường (hoặc thôn, ấp, tổ…), không chỉ có số.';
  if (REPEATED_LETTER.test(value)) return 'Địa chỉ có ký tự lặp bất thường, hãy kiểm tra lại.';
  if (value.split(/[ ,]+/).length < 2) return 'Ghi đủ địa chỉ, ví dụ: 12 Nguyễn Huệ hoặc Thôn 3.';
  if (!/\d/.test(value) && !PLACE_WORD.test(plain(value))) return 'Ghi rõ số nhà, hoặc đường, ngõ, thôn, ấp, tổ… để bên giao hàng tìm được.';
  return null;
}
