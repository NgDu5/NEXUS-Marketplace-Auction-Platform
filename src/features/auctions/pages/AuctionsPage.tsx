import { liveAware, useLiveInvalidate } from '../../../shared/live/live';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { auctionEventsQuery, auctionsQuery } from '../api';
import { auctionKeys } from '../keys';
import { AuctionGrid } from '../components/AuctionGrid';
import { EventsBand } from '../components/EventsBand';
import { AuctionsHeader } from '../components/AuctionsHeader';
import { FeaturedAuction } from '../components/FeaturedAuction';
import { discovery, type DiscoveryTab } from '../model';
import { QueryState } from '../../../shared/ui/Feedback';

export function AuctionsPage() {
  const auctions = useQuery(auctionsQuery(liveAware(30000, 4000)));
  const events = useQuery(auctionEventsQuery(liveAware(30000, 5000)));
  useLiveInvalidate(['auctions'], [auctionKeys.list, auctionKeys.events]);
  const [tab, setTab] = useState<DiscoveryTab>('all');
  const all = auctions.data ?? [];
  const { live, soon, ended, featured, grid } = discovery(all, tab);
  return <div className="max-w-[1240px] mx-auto px-gutter-mobile md:px-gutter py-space-lg flex flex-col gap-8">
    <AuctionsHeader tab={tab} setTab={setTab} counts={{ all: all.length, live: live.length, soon: soon.length, ended: ended.length }} />
    <EventsBand events={events.data ?? []} />
    <QueryState pending={auctions.isPending} error={auctions.error} empty={!all.length} emptyText="Chưa có phiên đấu giá nào được lên lịch.">
      {featured && tab !== 'ended' && <FeaturedAuction featured={featured} />}
      <AuctionGrid tab={tab} grid={grid} />
    </QueryState>
  </div>;
}
