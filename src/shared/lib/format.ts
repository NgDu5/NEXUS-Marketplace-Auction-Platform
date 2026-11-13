export const vnd = (value: unknown) => {
  try { return new Intl.NumberFormat('vi-VN').format(BigInt(String(value ?? 0))) + ' ₫'; } catch { return '—'; }
};
export const big = (value: unknown) => { try { return BigInt(String(value ?? 0)); } catch { return 0n; } };
export const time = (value: unknown) => (value ? new Date(String(value)).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : '—');
export const shortTime = (value: unknown) => (value ? new Date(String(value)).toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—');
export const relativeTime = (value: unknown, relativeTo?: unknown): string => {
  if (!value) return '—';
  try {
    const target = new Date(String(value)).getTime();
    if (Number.isNaN(target)) return '—';
    const now = relativeTo ? new Date(String(relativeTo)).getTime() : Date.now();
    const diffSec = Math.floor((now - target) / 1000);
    if (diffSec < 45) return 'vừa xong';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} phút trước`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours} giờ trước`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} ngày trước`;
  } catch {
    return '—';
  }
};
