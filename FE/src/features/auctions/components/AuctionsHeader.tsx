import type { DiscoveryTab } from '../model';

/** The filter of the lot list below the schedule. */
export function AuctionsHeader({ tab, setTab, counts }: { tab: DiscoveryTab; setTab: (tab: DiscoveryTab) => void; counts: { all: number; live: number; soon: number; ended: number } }) {
  const tabs = [['all', `Tất cả (${counts.all})`], ['live', `Đang đấu giá (${counts.live})`], ['soon', `Sắp mở (${counts.soon})`], ['ended', `Đã kết thúc (${counts.ended})`]] as const;
  return <div className="flex gap-1 rounded-lg bg-surface-container-low p-1 overflow-x-auto no-scrollbar self-start max-w-full" role="tablist" aria-label="Lọc sản phẩm đấu giá">
    {tabs.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`shrink-0 px-3 py-2 rounded-md font-label-md text-label-md ${tab === k ? 'bg-surface-container-high text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}>{l}</button>)}
  </div>;
}
