/**
 * What the coupon form accepts, checked as the maker types. The same limits as the server (which has the last word): money is a plain positive whole number, never a sign, never a silent clean-up of
 * what was typed; a percentage has at most two decimals; a campaign runs from the first minute of its first day to the last minute of its last day, in Vietnam time (UTC+7) whatever the browser's own zone is.
 */
export type CouponKind = 'PERCENT' | 'AMOUNT' | 'FREESHIP';

export interface CouponFormValues {
  code: string; title: string; kind: CouponKind; percent: string; amount: string; maxDiscount: string; minOrder: string; categoryId: string; productId: string; grantOn: string;
  startsAt: string; endsAt: string; totalLimit: string; perUserLimit: string; newBuyerOnly: boolean;
}
export type FormErrors = Partial<Record<keyof CouponFormValues, string>>;

export const MONEY_MIN = 1000;
export const MONEY_MAX = 100_000_000;
export const SHOP_AMOUNT_MAX = 5_000_000;
export const SHOP_PERCENT_MAX = 50;

export const vnd = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + ' ₫';

/** A whole positive number typed with or without Vietnamese thousands dots ("50000" or "50.000"). Empty is allowed here; the caller decides whether it is required. */
export function wholeNumber(text: string): { value?: number; empty?: boolean; error?: string } {
  const t = text.trim();
  if (!t) return { empty: true };
  if (/^[-+]/.test(t)) return { error: 'Chỉ nhập số nguyên dương, không có dấu + hoặc −.' };
  if (/^\d{1,3}(\.\d{3})+$/.test(t)) return { value: Number(t.replace(/\./g, '')) };
  if (/^\d+$/.test(t)) return { value: Number(t) };
  return { error: 'Chỉ nhập chữ số, ví dụ 50000 hoặc 50.000.' };
}

/** A percentage with at most two decimals, in basis points (10 % is 1000). */
export function percentBps(text: string, max = 100): { bps?: number; empty?: boolean; error?: string } {
  const t = text.trim().replace(',', '.');
  if (!t) return { empty: true };
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return { error: 'Nhập phần trăm từ 0,01 đến ' + max + ', tối đa hai số thập phân.' };
  const bps = Math.round(parseFloat(t) * 100);
  if (bps < 1 || bps > max * 100) return { error: 'Phần trăm giảm từ 0,01% đến ' + max + '%.' };
  return { bps };
}

const VN_OFFSET_MS = 7 * 3600_000;
const DAY_MS = 86400_000;
/** "2026-11-30" as typed in a date box means 00:00 of that day in Vietnam: the instant it stands for, as ISO text. */
export function vnDayStartIso(day: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!m) return null;
  const ms = Date.UTC(+m[1], +m[2] - 1, +m[3]) - VN_OFFSET_MS;
  return Number.isNaN(ms) || new Date(ms + VN_OFFSET_MS).getUTCDate() !== +m[3] ? null : new Date(ms).toISOString();
}
/** A campaign that ends on "2026-12-05" runs through the whole of that day, so it ends at 00:00 of the day after: the instant sent to the server. */
export function vnDayEndIso(day: string): string | null {
  const start = vnDayStartIso(day);
  return start ? new Date(Date.parse(start) + DAY_MS).toISOString() : null;
}
/** The Vietnam date of an instant, in the form a date box takes. */
export function isoToVnDay(iso: string | number): string { return new Date(new Date(iso).getTime() + VN_OFFSET_MS).toISOString().slice(0, 10); }
/** The last day a campaign runs, from the instant it ends (which is the start of the next day). */
export function lastDayOf(endsIso: string): string { return isoToVnDay(new Date(endsIso).getTime() - 1); }

export function emptyForm(now = Date.now()): CouponFormValues {
  return { code: '', title: '', kind: 'PERCENT', percent: '', amount: '', maxDiscount: '', minOrder: '', categoryId: '', productId: '', grantOn: '', startsAt: isoToVnDay(now), endsAt: isoToVnDay(now + 30 * DAY_MS), totalLimit: '', perUserLimit: '1', newBuyerOnly: false };
}

export interface CouponLike {
  code: string; title: string; kind: CouponKind; percent_bps: number | null; amount: string | null; max_discount: string | null; min_order: string; category_id: string | null; product_id?: string | null; grant_on: string | null;
  starts_at: string; ends_at: string; total_limit: number | null; per_user_limit: number; new_buyer_only?: boolean;
}
export function formOf(c: CouponLike): CouponFormValues {
  return {
    code: c.code, title: c.title, kind: c.kind, percent: c.percent_bps ? String(c.percent_bps / 100).replace('.', ',') : '', amount: c.amount ?? '', maxDiscount: c.max_discount ?? '', minOrder: c.min_order,
    categoryId: c.category_id ?? '', productId: c.product_id ?? '', grantOn: c.grant_on ?? '', startsAt: isoToVnDay(c.starts_at), endsAt: lastDayOf(c.ends_at), totalLimit: c.total_limit ? String(c.total_limit) : '', perUserLimit: String(c.per_user_limit), newBuyerOnly: !!c.new_buyer_only,
  };
}

const CODE = /^[A-Za-z0-9][A-Za-z0-9_-]{2,31}$/;

/** Checks every field. With no error the request body is returned (the code is left out when empty so the server makes one; `draft` is added by the caller). */
export function validate(v: CouponFormValues, shop: boolean, now = Date.now()): { errors: FormErrors; body?: Record<string, unknown> } {
  const errors: FormErrors = {};
  const body: Record<string, unknown> = {};
  const title = v.title.trim();
  if (title.length < 3 || title.length > 120) errors.title = 'Tên nội bộ từ 3 đến 120 ký tự.';
  if (v.code.trim() && !CODE.test(v.code.trim())) errors.code = 'Mã gồm 3–32 ký tự chữ, số, gạch ngang hoặc gạch dưới.';
  body.title = title; body.kind = v.kind;
  if (v.code.trim()) body.code = v.code.trim().toUpperCase();

  const money = (field: 'amount' | 'maxDiscount', label: string, required: boolean, cap = MONEY_MAX) => {
    const r = wholeNumber(v[field]);
    if (r.error) errors[field] = r.error;
    else if (r.empty) { if (required) errors[field] = 'Nhập ' + label + '.'; }
    else if (r.value! < MONEY_MIN || r.value! > cap) errors[field] = label[0].toUpperCase() + label.slice(1) + ' từ ' + vnd(MONEY_MIN) + ' đến ' + vnd(cap) + '.';
    else body[field] = String(r.value);
  };
  if (v.kind === 'PERCENT') {
    const r = percentBps(v.percent, shop ? SHOP_PERCENT_MAX : 100);
    if (r.error) errors.percent = r.error; else if (r.empty) errors.percent = 'Nhập phần trăm giảm.'; else body.percentBps = r.bps;
    money('maxDiscount', 'mức giảm tối đa', true);
  } else if (v.kind === 'AMOUNT') {
    money('amount', 'số tiền giảm', true, shop ? SHOP_AMOUNT_MAX : MONEY_MAX);
  } else money('maxDiscount', 'mức giảm phí vận chuyển tối đa', true);

  // the minimum order is required, and 0 is a valid answer ("no minimum")
  const min = wholeNumber(v.minOrder);
  if (min.error) errors.minOrder = min.error;
  else if (min.empty) errors.minOrder = 'Nhập đơn tối thiểu (nhập 0 nếu không yêu cầu).';
  else if (min.value! > MONEY_MAX) errors.minOrder = 'Đơn tối thiểu tối đa ' + vnd(MONEY_MAX) + '.';
  else body.minOrder = String(min.value);
  if (v.categoryId && v.productId) errors.productId = 'Chọn danh mục hoặc một sản phẩm, không chọn cả hai.';
  if (v.categoryId) body.categoryId = v.categoryId;
  if (shop && v.productId && v.kind !== 'FREESHIP') body.productId = v.productId;
  if (!shop && v.grantOn) body.grantOn = v.grantOn;

  const starts = vnDayStartIso(v.startsAt), ends = vnDayEndIso(v.endsAt);
  if (!starts) errors.startsAt = 'Chọn ngày bắt đầu.'; else body.startsAt = starts;
  if (!ends) errors.endsAt = 'Chọn ngày kết thúc.';
  else {
    body.endsAt = ends;
    if (starts && Date.parse(ends) <= Date.parse(starts)) errors.endsAt = 'Ngày kết thúc không được trước ngày bắt đầu.';
    else if (Date.parse(ends) <= now) errors.endsAt = 'Ngày kết thúc đã qua.';
  }
  const total = wholeNumber(v.totalLimit);
  if (total.error) errors.totalLimit = total.error; else if (!total.empty) { if (total.value! < 1) errors.totalLimit = 'Tổng lượt dùng tối thiểu 1.'; else body.totalLimit = total.value; }
  const per = wholeNumber(v.perUserLimit);
  if (per.error) errors.perUserLimit = per.error; else if (per.empty) errors.perUserLimit = 'Nhập số lượt tối đa mỗi người.'; else if (per.value! < 1 || per.value! > 100) errors.perUserLimit = 'Mỗi người từ 1 đến 100 lượt.'; else body.perUserLimit = per.value;
  if (v.newBuyerOnly) {
    if (!shop && v.grantOn) errors.newBuyerOnly = 'Điều kiện khách mới không dùng cho mã tặng tự động.';
    else body.newBuyerOnly = true;
  }
  return Object.keys(errors).length ? { errors } : { errors, body };
}
