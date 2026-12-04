import { useCountdown } from '../../../shared/hooks/useCountdown';

export function CountdownBlocks({ deadline, serverTime }: { deadline: string; serverTime?: string }) {
  const c = useCountdown(deadline, serverTime);
  const h = Math.floor(c.ms / 3_600_000), m = Math.floor((c.ms % 3_600_000) / 60_000), sec = Math.floor((c.ms % 60_000) / 1000);
  return <div className="grid grid-cols-4 gap-2">{[[h, 'Giờ'], [m, 'Phút'], [sec, 'Giây']].map(([v, l]) => <div key={String(l)} className="rounded-lg bg-surface-container p-2 text-center"><p className="font-headline-sm text-headline-sm text-on-surface tabular-nums">{String(v).padStart(2, '0')}</p><p className="font-label-sm text-label-sm text-outline uppercase">{l}</p></div>)}<div className="rounded-lg bg-surface-container p-2 text-center flex flex-col justify-center"><p className="font-label-md text-label-md text-tertiary">{c.over ? 'HẾT' : 'Trực tiếp'}</p><p className="font-label-sm text-label-sm text-outline">Máy chủ chốt</p></div></div>;
}
