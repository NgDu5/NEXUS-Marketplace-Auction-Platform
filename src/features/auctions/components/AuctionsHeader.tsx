import type { DiscoveryTab } from '../model';

export function AuctionsHeader({ tab, setTab, counts }: { tab: DiscoveryTab; setTab: (tab: DiscoveryTab) => void; counts: { all: number; live: number; soon: number; ended: number } }) {
  return (
    <>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4"><div><h1 className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl mt-1">Phiên đấu giá đang mở</h1></div>
      <div className="flex gap-1 rounded-lg bg-surface-container-low p-1 overflow-x-auto no-scrollbar" role="tablist">{([['all', `Tất cả phiên (${counts.all})`], ['live', `Đang diễn ra (${counts.live})`], ['soon', `Sắp mở (${counts.soon})`], ['ended', `Đã kết thúc (${counts.ended})`]] as const).map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`px-3 h-9 rounded whitespace-nowrap font-label-md text-label-md ${tab === k ? 'bg-surface-container-high text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}>{l}</button>)}</div></div>
    </>
  );
}
