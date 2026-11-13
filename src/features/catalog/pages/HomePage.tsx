import { useEffect, useMemo, useState } from 'react';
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

  useEffect(() => {
    let lastWheelTime = 0;
    const onWindowWheel = (e: WheelEvent) => {
      const now = Date.now();
      if (now - lastWheelTime < 800) return;

      const heroEl = document.getElementById('hero-stage');
      const heroHeight = heroEl ? heroEl.offsetHeight : window.innerHeight;
      const currentScroll = window.scrollY;

      // When user is near the hero (at top) and rolls wheel DOWN:
      if (e.deltaY > 15 && currentScroll < 80) {
        lastWheelTime = now;
        window.scrollTo({ top: heroHeight, behavior: 'smooth' });
      }
      // When user is near top of spotlight section and rolls wheel UP:
      else if (e.deltaY < -15 && currentScroll >= heroHeight - 80 && currentScroll <= heroHeight + 160) {
        lastWheelTime = now;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('wheel', onWindowWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWindowWheel);
  }, []);

  return (
    <div className="flex flex-col w-full">
      <HomeHero />
      <div id="spotlight-lot" className="w-full flex flex-col min-h-screen pt-28 sm:pt-32 pb-16">
        {spotlight && <LiveAuctionBar spotlight={spotlight} lead={lead} />}
        <SpotlightLot
          spotlight={spotlight}
          lead={lead}
          next={next}
          pending={auctions.isPending}
          error={auctions.error}
        />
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
