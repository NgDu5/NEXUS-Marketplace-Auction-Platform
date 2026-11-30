import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auctionEventsQuery, auctionsQuery } from '../../auctions/api';
import { auctionKeys } from '../../auctions/keys';
import { joinableEvents, spotlightAuction, topLiveAuctions } from '../../auctions/model';
import type { Auction } from '../../auctions/types';
import { categoriesQuery, homeProductsQuery } from '../api';
import { liveAware, useLiveInvalidate } from '../../../shared/live/live';
import { CuratedShelf } from '../components/home/CuratedShelf';
import { EndingSoon } from '../components/home/EndingSoon';
import { HomeHero } from '../components/home/HomeHero';
import { TrustStrip } from '../components/home/TrustStrip';
import { UpcomingAuction } from '../components/home/UpcomingAuction';
import { useQuickBuy } from '../hooks/useQuickBuy';

/** The lots closest to closing, excluding the lead lot already showcased first in the hero. */
const endingSoon = (all: readonly Auction[], leadId: string | undefined): Auction[] =>
  all
    .filter((a) => a.status === 'ACTIVE' && a.id !== leadId)
    .sort((a, b) => a.ends_at.localeCompare(b.ends_at))
    .slice(0, 3);

export function HomePage() {
  const auctions = useQuery(auctionsQuery(liveAware(30000, 5000)));
  const events = useQuery(auctionEventsQuery(liveAware(30000, 5000)));
  const categories = useQuery(categoriesQuery());
  const [category, setCategory] = useState('');
  const products = useQuery(homeProductsQuery(category));
  const quick = useQuickBuy();

  // The live channel tells us a lot changed; the hero and the panels then read the authorised API again.
  useLiveInvalidate(['auctions'], [auctionKeys.list, auctionKeys.events]);

  const all = useMemo(() => auctions.data ?? [], [auctions.data]);
  const heroLots = useMemo(() => {
    const liveTop = topLiveAuctions(all);
    if (liveTop.length > 0) return liveTop;
    const fallback = spotlightAuction(all);
    return fallback ? [fallback] : [];
  }, [all]);
  const soon = useMemo(() => endingSoon(all, heroLots[0]?.id), [all, heroLots]);

  const nextEvent = useMemo(() => {
    const list = events.data ?? [];
    // Only a session the server still reports as upcoming belongs in "the next session".
    return joinableEvents(list)
      .filter((e) => e.phase === 'UPCOMING')
      .sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];
  }, [events.data]);

  // A lot to hang the reminder on: one of the next session's own lots. Never the featured lot of a
  // different, already-running session.
  const reminderLot = useMemo(() => {
    if (!nextEvent) return undefined;
    return all.find((a) => a.event_id === nextEvent.id && (a.status === 'SCHEDULED' || a.status === 'ACTIVE'));
  }, [all, nextEvent]);

  return (
    <div className="flex w-full flex-col">
      <HomeHero lots={heroLots} />

      {/* Seamless gradient transition from Hero's #0b0f0d bottom edge into the moss-gold ambient backdrop */}
      <div
        id="auction-floor"
        className="relative w-full bg-[linear-gradient(to_bottom,#0b0f0d_0%,rgba(11,15,13,0.45)_96px,transparent_190px)]"
      >
        <div className="relative mx-auto w-full max-w-[1440px] px-5 pb-10 pt-24 sm:px-8 sm:pt-28 lg:px-10">
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1.42fr)_minmax(0,1fr)] lg:gap-7 xl:gap-9">
            <EndingSoon lots={soon} />
            <UpcomingAuction event={nextEvent} lotId={reminderLot?.id} />
          </div>

          <div className="mt-8 sm:mt-9">
            <TrustStrip />
          </div>
        </div>
      </div>

      <CuratedShelf
        categories={categories.data ?? []}
        category={category}
        onCategory={setCategory}
        products={products.data}
        pending={products.isPending}
        error={products.error}
        quick={quick}
      />
    </div>
  );
}
