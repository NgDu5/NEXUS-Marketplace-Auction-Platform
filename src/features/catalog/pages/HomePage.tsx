import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auctionsQuery } from '../../auctions/api';
import { leadingAmount, nextMinimum, spotlightAuction } from '../../auctions/model';
import { categoriesQuery, homeProductsQuery } from '../api';
import { CuratedShelf } from '../components/home/CuratedShelf';
import { HomeHero } from '../components/home/HomeHero';
import { LiveAuctionBar } from '../components/home/LiveAuctionBar';
import { SpotlightLot } from '../components/home/SpotlightLot';
import { useQuickBuy } from '../hooks/useQuickBuy';

export function HomePage() {
  const auctions = useQuery(auctionsQuery(5000));
  const categories = useQuery(categoriesQuery());
  const [category, setCategory] = useState('');
  const products = useQuery(homeProductsQuery(category));
  const quick = useQuickBuy();
  const spotlight = useMemo(() => spotlightAuction(auctions.data ?? []), [auctions.data]);
  const lead = spotlight ? leadingAmount(spotlight) : null;
  const next = spotlight ? nextMinimum(spotlight) : 0n;
  return <div className="flex flex-col w-full">
    {spotlight && <LiveAuctionBar spotlight={spotlight} lead={lead} />}
    <HomeHero />
    <SpotlightLot spotlight={spotlight} lead={lead} next={next} pending={auctions.isPending} error={auctions.error} />
    <CuratedShelf categories={categories.data ?? []} category={category} onCategory={setCategory} products={products.data} pending={products.isPending} error={products.error} quick={quick} />
  </div>;
}
