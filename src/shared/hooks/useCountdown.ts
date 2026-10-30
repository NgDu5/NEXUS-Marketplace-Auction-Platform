import { useEffect, useState } from 'react';
export function useCountdown(deadline: unknown, serverTime?: unknown) {
  const [now, setNow] = useState(() => Date.now());
  const [offset] = useState(() => (serverTime ? new Date(String(serverTime)).getTime() - Date.now() : 0));
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (!deadline) return { ms: 0, text: '—', over: true };
  const ms = Math.max(0, new Date(String(deadline)).getTime() - (now + offset));
  const h = Math.floor(ms / 3_600_000), m = Math.floor((ms % 3_600_000) / 60_000), sec = Math.floor((ms % 60_000) / 1000);
  const p = (n: number) => String(n).padStart(2, '0');
  return { ms, text: h >= 48 ? `${Math.floor(h / 24)} ngày ${p(h % 24)}:${p(m)}` : `${p(h)}:${p(m)}:${p(sec)}`, over: ms === 0 };
}
