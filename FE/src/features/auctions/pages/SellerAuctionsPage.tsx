import { liveAware, useLiveInvalidate } from '../../../shared/live/live';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { sellerAuctionsQuery } from '../api';
import { auctionKeys } from '../keys';
import { CreateRecoveryCard } from '../components/CreateRecoveryCard';
import { DraftAuctionRow } from '../components/DraftAuctionRow';
import { EndedAuctionCard } from '../components/EndedAuctionCard';
import { LiveAuctionCard } from '../components/LiveAuctionCard';
import { ScheduledAuctionCard } from '../components/ScheduledAuctionCard';
import { SellerAuctionKpis } from '../components/SellerAuctionKpis';
import { sellerGroups } from '../model';
import { go } from '../../../shared/lib/navigation';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

export function SellerAuctionsPage() {
  const auctions = useQuery(sellerAuctionsQuery({ refetchInterval: liveAware(30000, 3000) }));
  useLiveInvalidate(['auctions'], [auctionKeys.seller]);
  const [tab, setTab] = useState('all');
  const all = useMemo(() => auctions.data ?? [], [auctions.data]);
  const { live, scheduled, drafts, ended, won, noBids } = sellerGroups(all);
  const show = (k: string) => tab === 'all' || tab === k;
  return <>
    <SellerHeader crumb="Quản trị đấu giá" title="Hội đồng đấu giá của bạn" actions={<Link to="seller/auctions/new" className="nx-btn uppercase tracking-wider"><Icon name="add" className="text-[18px]" />Thiết lập phiên mới</Link>} />
    <CreateRecoveryCard onDone={(r) => go('seller/auctions?highlight=' + r.id)} />
    <SellerAuctionKpis live={live.length} scheduled={scheduled.length} ended={ended.length} won={won} noBids={noBids} />
    <div className="flex gap-2 overflow-x-auto mb-6 no-scrollbar" role="tablist">{([['all', `Tất cả (${all.length})`], ['live', `Đang diễn ra (${live.length})`], ['scheduled', `Lên lịch (${scheduled.length})`], ['draft', `Nháp (${drafts.length})`], ['ended', `Kết thúc (${ended.length})`]] as const).map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`px-4 h-10 rounded-lg whitespace-nowrap font-label-md text-label-md ${tab === k ? 'bg-surface-container-high text-primary' : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'}`}>{l}</button>)}</div>
    <QueryState pending={auctions.isPending} error={auctions.error} empty={!all.length} emptyText={<span className="flex flex-col items-center gap-3">Bạn chưa có phiên nào.<Link to="seller/auctions/new" className="nx-btn h-10">Thiết lập phiên đầu tiên</Link></span>}>
      {show('live') && live.length > 0 && <section className="mb-8"><h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md flex items-center gap-2 mb-4"><span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />Khán phòng trực tiếp</h2>
        {live.map((a) => <LiveAuctionCard key={a.id} a={a} />)}</section>}
      {show('scheduled') && scheduled.length > 0 && <section className="mb-8"><h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md flex items-center gap-2 mb-4"><Icon name="event" className="text-primary" />Phiên đã lên lịch & khóa tồn kho</h2><div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{scheduled.map((a) => <ScheduledAuctionCard key={a.id} a={a} />)}</div></section>}
      {show('draft') && drafts.length > 0 && <section className="mb-8"><h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md flex items-center gap-2 mb-1"><Icon name="draft" className="text-primary" />Nháp — chưa giữ hàng</h2><p className="font-body-sm text-body-sm text-on-surface-variant mb-4">Nháp không công khai và không khóa tồn. Lên lịch sẽ kiểm tra lại trạng thái sản phẩm, tồn khả dụng và giờ kết thúc.</p>
        <div className="flex flex-col gap-3">{drafts.map((a) => <DraftAuctionRow key={a.id} a={a} />)}</div></section>}
      {show('ended') && ended.length > 0 && <section><h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md flex items-center gap-2 mb-4"><Icon name="inventory" className="text-primary" />Phiên đã kết thúc & đơn kết quả</h2><div className="flex flex-col gap-4">{ended.map((a) => <EndedAuctionCard key={a.id} a={a} />)}</div></section>}
    </QueryState>
  </>;
}
