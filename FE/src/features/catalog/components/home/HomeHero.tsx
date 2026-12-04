import { useEffect, useState } from 'react';
import type { Auction } from '../../../auctions/types';
import { go } from '../../../../shared/lib/navigation';
import { Icon } from '../../../../shared/ui/Icon';
import { useHeroScrollSnap } from '../../hooks/useHeroScrollSnap';
import { HeroAuctionShowcase } from './HeroAuctionShowcase';
import { GoldenDust } from './Botanical';

const HERO_INTRO_KEY = 'nx_hero_revealed_v1';

/**
 * Full-viewport locked Hero section (`h-[100dvh] overflow-hidden`) with fluid `clamp()`/`vh`/`vw`
 * scaling across 13" laptops, Full HD, 2K, 4K, and mobile viewports. Includes two-way smooth scroll
 * snapping between the Hero and `#auction-floor`, a high-resolution botanical gallery backdrop,
 * left contrast veil, and an elevated bottom-center scroll indicator.
 */
export function HomeHero({ lots }: { lots: readonly Auction[] }) {
  const [introState] = useState<'play' | 'done'>(() => {
    try {
      return sessionStorage.getItem(HERO_INTRO_KEY) === '1' ? 'done' : 'play';
    } catch {
      return 'play';
    }
  });

  const { snapToNextSection } = useHeroScrollSnap({
    heroId: 'hero-stage',
    nextSectionId: 'auction-floor',
  });

  useEffect(() => {
    if (introState !== 'play') return;
    const t = setTimeout(() => {
      try {
        sessionStorage.setItem(HERO_INTRO_KEY, '1');
      } catch {
        // Ignore storage restrictions in private browsing.
      }
    }, 2100);
    return () => clearTimeout(t);
  }, [introState]);

  return (
    <section
      id="hero-stage"
      data-intro={introState}
      className="relative flex h-[100dvh] w-full flex-col justify-center overflow-hidden bg-[#0b0f0d] pt-[clamp(5.25rem,10.5vh,7.25rem)] pb-[clamp(4.75rem,10vh,7rem)]"
      aria-label="Nexus — Ngôi nhà đấu giá"
    >
      {/* ---- Hero Environmental Backdrop: High-resolution botanical gallery & dark stone arches ---- */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src="/assets/living-vault/nexus-hero-gallery-uhd.jpg"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="nx-hero-photo absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Left-to-right contrast gradient for crisp left editorial typography */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to right, rgba(11, 15, 13, 0.85) 0%, rgba(11, 15, 13, 0.4) 55%, rgba(11, 15, 13, 0.2) 100%)',
          }}
        />

        {/* Mobile/tablet readability veil */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,15,13,0.45)_0%,rgba(11,15,13,0.22)_50%,rgba(11,15,13,0.72)_100%)] lg:hidden" />

        {/* Subtle top edge glaze under the floating navbar */}
        <div className="absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,rgba(11,15,13,0.72)_0%,transparent_100%)]" />

        {/* Smooth bottom fade-out into the body background */}
        <div
          className="absolute inset-x-0 bottom-0 h-[clamp(7rem,16vh,11rem)]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(11, 15, 13, 0) 0%, rgba(11, 15, 13, 0.68) 60%, #0b0f0d 100%)',
          }}
        />

        <GoldenDust />
      </div>

      {/* ---- Hero Two-Column Content ---- */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-[clamp(1rem,2.4vh,2.5rem)] md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:gap-6 lg:gap-[clamp(1.75rem,3vw,3.5rem)]">
          {/* Left Column: Fluid editorial introduction */}
          <div className="max-w-[min(560px,92vw)]">
            <p
              className="nx-rise inline-flex items-center gap-2.5 text-[clamp(9px,0.72vw,11px)] font-medium uppercase tracking-[0.28em] text-[#c3a47b]"
              style={{ animationDelay: '100ms' }}
            >
              <span className="h-px w-6 bg-[#c3a47b]/65" />
              Tuyển chọn những tuyệt tác
            </p>

            <h1 className="mt-[clamp(0.65rem,1.5vh,1.25rem)] font-serif text-[clamp(1.85rem,3.4vw,3.625rem)] leading-[1.06] tracking-[-0.015em] text-[#f6f5ef]">
              <span className="nx-rise block" style={{ animationDelay: '190ms' }}>
                Những <em className="nx-gold-sweep font-bold italic text-[#dbc39c]">tuyệt tác,</em>
              </span>
              <span className="nx-rise block" style={{ animationDelay: '320ms' }}>
                chờ một chủ nhân.
              </span>
            </h1>

            <p
              className="nx-rise mt-[clamp(0.55rem,1.35vh,1.25rem)] max-w-[min(420px,90vw)] text-[clamp(0.8125rem,0.95vw,0.9375rem)] leading-[1.6] text-white/75"
              style={{ animationDelay: '460ms' }}
            >
              Tham gia những phiên đấu giá trực tuyến và khám phá các món đồ sưu tầm độc bản.
            </p>

            <div className="nx-rise mt-[clamp(0.85rem,2.2vh,2rem)] flex flex-wrap items-center gap-3" style={{ animationDelay: '580ms' }}>
              <button
                type="button"
                onClick={() => go('catalog')}
                className="sylva-btn-liquid group !h-[clamp(2.5rem,4.6vh,3rem)] !px-[clamp(1.25rem,1.8vw,1.75rem)] !text-[clamp(11px,0.8vw,12px)]"
              >
                <span>Khám phá đấu giá</span>
                <Icon name="arrow_forward" className="text-[17px] transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              <a
                href="#/auctions"
                className="inline-flex h-[clamp(2.5rem,4.6vh,3rem)] items-center gap-2 rounded-full border border-white/20 bg-black/25 px-[clamp(1.1rem,1.6vw,1.5rem)] text-[clamp(11px,0.8vw,12px)] font-medium tracking-wide text-white/88 backdrop-blur-sm transition-colors hover:border-[#c3a47b]/55 hover:text-[#dbc39c]"
              >
                Xem lịch phiên
              </a>
            </div>
          </div>

          {/* Right Column: Top 3 Live Auction Showcase Carousel */}
          <div className="w-full max-w-[420px] justify-self-center md:ml-auto md:justify-self-end lg:max-w-[clamp(370px,31vw,490px)]">
            <HeroAuctionShowcase lots={lots} />
          </div>
        </div>
      </div>

      {/* ---- Elevated Bottom-center Scroll Indicator (32px–40px above bottom edge) ---- */}
      <div className="absolute bottom-8 left-1/2 z-20 -translate-x-1/2 sm:bottom-10">
        <button
          type="button"
          onClick={snapToNextSection}
          className="group flex flex-col items-center gap-2 text-white/65 transition-colors hover:text-[#dbc39c] focus-visible:outline-none"
          aria-label="Cuộn để khám phá"
        >
          <span className="relative h-7 w-px overflow-hidden bg-white/25">
            <span className="sylva-trickle-anim absolute inset-x-0 top-0 h-3.5 w-full bg-gradient-to-b from-transparent via-[#dbc39c] to-[#c3a47b]" />
          </span>
          <span className="whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.22em] text-white/65 transition-colors group-hover:text-[#dbc39c]">
            Cuộn để khám phá
          </span>
        </button>
      </div>
    </section>
  );
}
