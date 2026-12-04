import type { Auction } from '../../../auctions/types';
import { ProductImage } from '../../../../shared/ui/ProductImage';
import { Icon } from '../../../../shared/ui/Icon';
import { BotanicalCorner, LeafEmblem } from './Botanical';

/**
 * The featured collectible, shown the way a private auction house presents its lead lot:
 * a restrained champagne-gold framed vitrine floating above the conservatory's stone pedestal,
 * with a single drawn gold ring and soft natural spotlight.
 *
 * The seller's real photograph keeps its authenticity and remains the focal point.
 */
export function FeaturedLot({ lot, conditionLabel }: { lot: Auction | undefined; conditionLabel: string }) {
  if (!lot) {
    return (
      <div className="relative mx-auto flex aspect-[16/10] w-full max-w-[300px] flex-col items-center justify-center gap-3 rounded-[22px] border border-dashed border-[#c3a47b]/25 bg-[#121811]/78 px-5 text-center shadow-[0_24px_60px_rgba(4,7,4,0.48)] backdrop-blur-md sm:max-w-[350px] lg:max-w-[390px]">
        <Icon name="inventory_2" className="text-[28px] text-[#c3a47b]/70" />
        <p className="max-w-[180px] text-[11px] leading-relaxed text-white/60">Chưa có hiện vật nào đang được trưng bày.</p>
      </div>
    );
  }

  return (
    <figure className="relative mx-auto w-full max-w-[300px] sm:max-w-[350px] lg:max-w-[390px]">
      {/* Single champagne-gold SVG orbit drawn clockwise around the collectible */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[124%] -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 400 400" fill="none">
          <circle cx="200" cy="200" r="188" stroke="#dbc39c" strokeOpacity="0.34" strokeWidth="1" pathLength={1} className="nx-lot-ring" />
        </svg>
      </div>

      {/* Soft natural spotlight matching the conservatory's central light shaft */}
      <div
        className="pointer-events-none absolute -inset-10 bg-[radial-gradient(52%_46%_at_50%_40%,rgba(226,204,162,0.22)_0%,rgba(219,195,156,0.06)_50%,transparent_75%)]"
        aria-hidden="true"
      />

      <div className="nx-lot-reveal relative overflow-hidden rounded-[22px] border border-[#c3a47b]/35 bg-[linear-gradient(176deg,rgba(24,31,23,0.88)_0%,rgba(15,20,14,0.95)_100%)] shadow-[0_28px_72px_rgba(4,7,4,0.62),inset_0_1px_0_rgba(255,248,232,0.09)] backdrop-blur-md">
        {/* Restrained engraved corner hairlines */}
        <BotanicalCorner className="pointer-events-none absolute left-2 top-2 z-10 h-6 w-6" opacity={0.38} />
        <BotanicalCorner className="pointer-events-none absolute bottom-2 right-2 z-10 h-6 w-6" opacity={0.38} flipX flipY />

        <div className="flex items-center justify-between gap-3 px-4 pb-1.5 pt-3.5">
          <span className="inline-flex items-center gap-1.5 text-[8.5px] font-medium uppercase tracking-[0.18em] text-[#dbc39c]/90">
            <LeafEmblem className="h-3 w-3 text-[#c3a47b]" />
            Phiên {lot.sku_snapshot}
          </span>
          <span className="truncate text-[8.5px] uppercase tracking-[0.14em] text-white/45">{conditionLabel}</span>
        </div>

        {/* Controlled clip-path reveal + light sweep over the real product photograph */}
        <div className="nx-lot-clip relative mx-3 overflow-hidden rounded-[14px] border border-[#c3a47b]/20 aspect-[16/10] bg-black/40">
          <ProductImage
            src={lot.image_ref_snapshot}
            alt={lot.product_title_snapshot}
            className="nx-lot-image h-full w-full object-cover object-[50%_50%]"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(84%_76%_at_50%_50%,transparent_58%,rgba(12,16,11,0.34)_100%)]"
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-[linear-gradient(180deg,transparent,rgba(15,20,14,0.65))]" aria-hidden="true" />
          {/* Single thin light sweep across the product photograph */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="nx-light-sweep absolute -inset-y-8 left-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,248,232,0.22),transparent)]" />
          </div>
        </div>

        <figcaption className="px-4 pb-4 pt-3 text-center">
          <p className="truncate font-serif text-[17px] leading-snug text-[#f6f5ef]">{lot.product_title_snapshot}</p>
          <p className="mt-1 truncate text-[10px] text-white/45">
            Người ủy thác · <span className="text-white/65">{lot.seller_name}</span>
          </p>
        </figcaption>
      </div>

      {/* Plinth grounding shadow */}
      <div
        className="pointer-events-none mx-auto mt-3 h-4 w-[66%] rounded-[50%] bg-[radial-gradient(50%_50%_at_50%_50%,rgba(0,0,0,0.62),transparent_74%)] blur-[3px]"
        aria-hidden="true"
      />
    </figure>
  );
}
