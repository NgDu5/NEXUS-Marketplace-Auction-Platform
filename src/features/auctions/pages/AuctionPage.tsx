import { liveAware, useLiveInvalidate } from '../../../shared/live/live';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRoute } from '../../../shared/lib/router';
import { useSession } from '../../identity/hooks/useSession';
import { PublicDossierPanel } from '../../catalog/components/DossierPanel';
import { auctionQuery, auctionsQuery } from '../api';
import { auctionKeys } from '../keys';
import { AuctionHeaderBand } from '../components/AuctionHeaderBand';
import { AuctionMedia } from '../components/AuctionMedia';
import { ExtensionHistory } from '../components/ExtensionHistory';
import { AuctionStopAction } from '../components/AuctionStopAction';
import { BidPanel } from '../components/BidPanel';
import { EndedBanner } from '../components/EndedBanner';
import { RelatedLiveAuctions } from '../components/RelatedLiveAuctions';
import { bidAccess, isLeading, leadingAmount, myBids, otherLiveAuctions } from '../model';
import { QueryState } from '../../../shared/ui/Feedback';

export function AuctionPage({ id }: { id: string }) {
  const { me, can } = useSession();
  const { query } = useRoute();
  const auction = useQuery(auctionQuery(id));
  const auctions = useQuery(auctionsQuery(liveAware(30000, 5000)));
  useLiveInvalidate([`auction:${id}`, 'auctions'], [auctionKeys.detail(id), auctionKeys.list]);
  const a = auction.data;
  const bids = useMemo(() => a?.bids ?? [], [a]);
  const access = a ? bidAccess(a, me, can) : { open: false, own: false, canBid: false };
  const mine = useMemo(() => myBids(bids), [bids]);
  const leading = isLeading(bids);
  const lead = a ? leadingAmount(a) : '';
  const initial = query.get('amount') ?? undefined;
  const otherLive = useMemo(() => otherLiveAuctions(auctions.data ?? [], id), [auctions.data, id]);
  return <QueryState pending={auction.isPending} error={auction.error}>{a && <div className="max-w-[1240px] mx-auto px-gutter-mobile md:px-gutter py-4 flex flex-col gap-4 pb-8">
    <AuctionHeaderBand a={a} />
    {!access.open && <EndedBanner a={a} mine={mine.length > 0} />}
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7"><AuctionMedia a={a} bids={bids} /></div>
      <aside className="lg:col-span-5 flex flex-col gap-4">
        <BidPanel a={a} id={id} lead={lead} leading={leading} access={access} initial={initial} />
        {can('AUCTION.SUSPEND') && ['SCHEDULED', 'ACTIVE'].includes(a.status) && <div className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-2" data-testid="suspend-auction"><p className="font-label-md text-label-md">Kiểm duyệt phiên (nhân viên)</p><AuctionStopAction id={id} as="staff" /></div>}
      </aside>
      {(a.extensions.length > 0) && <div className="lg:col-span-7 flex flex-col gap-4"><ExtensionHistory a={a} /></div>}
      <div className="lg:col-span-7 empty:hidden"><PublicDossierPanel area="auctions" id={id} /></div>
    </div>
    <RelatedLiveAuctions items={otherLive} pending={auctions.isPending} serverTime={a.server_time} />
  </div>}</QueryState>;
}
