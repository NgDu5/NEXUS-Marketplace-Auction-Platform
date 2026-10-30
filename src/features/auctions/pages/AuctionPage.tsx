import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRoute } from '../../../shared/lib/router';
import { useSession } from '../../identity/hooks/useSession';
import { auctionQuery } from '../api';
import { AuctionHeaderBand } from '../components/AuctionHeaderBand';
import { AuctionMedia } from '../components/AuctionMedia';
import { BidHistory } from '../components/BidHistory';
import { ExtensionHistory } from '../components/ExtensionHistory';
import { AuctionStopAction } from '../components/AuctionStopAction';
import { BidPanel } from '../components/BidPanel';
import { EndedBanner } from '../components/EndedBanner';
import { bidAccess, isLeading, leadingAmount, myBids } from '../model';
import { QueryState } from '../../../shared/ui/Feedback';

export function AuctionPage({ id }: { id: string }) {
  const { me, can } = useSession();
  const { query } = useRoute();
  const auction = useQuery(auctionQuery(id));
  const a = auction.data;
  const bids = useMemo(() => a?.bids ?? [], [a]);
  const access = a ? bidAccess(a, me, can) : { open: false, own: false, canBid: false };
  const mine = useMemo(() => myBids(bids), [bids]);
  const leading = isLeading(bids);
  const lead = a ? leadingAmount(a) : '';
  const initial = query.get('amount') ?? undefined;
  return <QueryState pending={auction.isPending} error={auction.error}>{a && <div className="max-w-[1240px] mx-auto px-gutter-mobile md:px-gutter py-space-lg flex flex-col gap-6 pb-space-lg">
    <AuctionHeaderBand a={a} />
    {!access.open && <EndedBanner a={a} mine={mine.length > 0} />}
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 lg:row-start-1"><AuctionMedia a={a} /></div>
      <aside className="lg:col-span-5 lg:row-start-1 lg:row-span-2 flex flex-col gap-6">
        <BidPanel a={a} id={id} lead={lead} leading={leading} access={access} initial={initial} />
        {can('AUCTION.SUSPEND') && ['SCHEDULED', 'ACTIVE'].includes(a.status) && <div className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-2" data-testid="suspend-auction"><p className="font-label-md text-label-md">Kiểm duyệt phiên (nhân viên)</p><AuctionStopAction id={id} as="staff" /></div>}
      </aside>
      <div className="lg:col-span-7 lg:row-start-2 flex flex-col gap-6"><ExtensionHistory a={a} /><BidHistory a={a} bids={bids} /></div>
    </div>
  </div>}</QueryState>;
}
