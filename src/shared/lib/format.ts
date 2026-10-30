export const vnd = (value: unknown) => {
  try { return new Intl.NumberFormat('vi-VN').format(BigInt(String(value ?? 0))) + ' ₫'; } catch { return '—'; }
};
export const big = (value: unknown) => { try { return BigInt(String(value ?? 0)); } catch { return 0n; } };
export const time = (value: unknown) => (value ? new Date(String(value)).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : '—');
export const shortTime = (value: unknown) => (value ? new Date(String(value)).toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—');
