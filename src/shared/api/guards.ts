export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
export const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

export class ResponseShapeError extends Error {
  constructor(what: string) { super(`Phản hồi máy chủ không đúng định dạng (${what}). Hãy tải lại trang; nếu lỗi lặp lại, báo mã yêu cầu cho hỗ trợ.`); }
}

export function expectShape<T>(value: unknown, check: (v: unknown) => v is T, what: string): T {
  if (!check(value)) throw new ResponseShapeError(what);
  return value;
}
