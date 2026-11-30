import type { Auction } from '../../../auctions/types';
import { leadingAmount } from '../../../auctions/model';
import { vnd } from '../../../../shared/lib/format';
import { Icon } from '../../../../shared/ui/Icon';
import { MechanicalCountdown } from '../../../../shared/ui/MechanicalCountdown';
import { ProductImage } from '../../../../shared/ui/ProductImage';
import { useScrollReveal } from '../../../../shared/hooks/useScrollReveal';
import { FernOrnament, LeafEmblem } from './Botanical';

/**
 * Lots approaching their end, ordered by the end instant the server reports. Cards carry only data
 * the auction list already returns: photograph, title, leading price, valid bid count and countdown.
 *
 * The layout follows the number of real lots: a three-column gallery, a balanced pair, one wide
 * editorial card, or a deliberate empty state. No product is duplicated to fill a grid.
 */
export function EndingSoon({ lots }: { lots: readonly Auction[] }) {
  const { ref, shown } = useScrollReveal<HTMLElement>();

  return (
    <section ref={ref} data-shown={shown} className="nx-reveal relative flex w-full flex-col" aria-labelledby="ending-soon-title">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="nx-eyebrow flex items-center gap-2 text-[9.5px]">
            <LeafEmblem className="h-3.5 w-3.5 text-[#c3a47b]" />
            Sắp khép lại
          </p>
          <h2 id="ending-soon-title" className="mt-1.5 font-serif text-[22px] leading-tight text-[#f4f5f1] sm:text-[25px]">Đấu giá sắp kết thúc</h2>
        </div>
        <a href="#/auctions" className="group inline-flex shrink-0 items-center gap-1.5 pb-1 text-[11px] text-[#c3a47b]/85 transition-colors hover:text-[#dbc39c]">
          Xem tất cả
          <Icon name="arrow_forward" className="nx-lot-card-arrow text-[14px]" />
        </a>
      </div>

      {lots.length === 0 && <EmptyEndingSoon />}
      {lots.length === 1 && <SingleLot lot={lots[0]} />}
      {lots.length === 2 && (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {lots.map((a, i) => <GridLot key={a.id} lot={a} index={i} />)}
        </div>
      )}
      {lots.length >= 3 && (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {lots.map((a, i) => <GridLot key={a.id} lot={a} index={i} />)}
        </div>
      )}
    </section>
  );
}

function EmptyEndingSoon() {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-[20px] border border-dashed border-[#c3a47b]/20 bg-[linear-gradient(160deg,rgba(31,37,28,0.58),rgba(20,25,18,0.72))] px-6 py-9 text-center">
      <FernOrnament className="pointer-events-none absolute -right-6 top-1/2 h-44 w-24 -translate-y-1/2 opacity-[0.45]" opacity={0.4} />
      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#c3a47b]/25 bg-[#c3a47b]/[0.06] text-[#c3a47b]">
        <Icon name="local_florist" className="text-[20px]" />
      </span>
      <p className="mt-3 font-serif text-[19px] text-[#f2f3ef]">Chưa có phiên nào sắp khép lại</p>
      <p className="mt-1.5 max-w-[36ch] text-[11px] leading-relaxed text-white/40">
        Các phiên đang mở sẽ xuất hiện tại đây khi gần đến giờ kết thúc.
      </p>
      <a href="#/auctions" className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-[#c3a47b] transition-colors hover:text-[#dbc39c]">
        Xem toàn bộ phiên đấu giá
        <Icon name="arrow_forward" className="text-[14px]" />
      </a>
    </div>
  );
}

/** One lot: a horizontal editorial card that uses the full width instead of stretching a narrow tile. */
function SingleLot({ lot }: { lot: Auction }) {
  return (
    <a
      href={'#/auctions/' + lot.id}
      className="nx-lot-card group grid flex-1 overflow-hidden rounded-[20px] border border-white/10 bg-[linear-gradient(160deg,rgba(35,42,31,0.88),rgba(22,27,20,0.94))] sm:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-black/40 sm:aspect-auto sm:min-h-[214px]">
        <ProductImage
          src={lot.image_ref_snapshot}
          alt={lot.product_title_snapshot}
          className="nx-lot-card-image h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_48%,rgba(15,19,13,0.78)_100%)]" />
        <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[10px] tabular-nums text-[#f0e4cc] backdrop-blur-md">
          <MechanicalCountdown deadline={lot.ends_at} compact />
        </span>
        {lot.highest_amount && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-[#c3a47b]/30 bg-[#c3a47b]/20 px-2 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-[#dbc39c]">
            <span className="h-1 w-1 rounded-full bg-[#c3a47b]" />
            Dẫn đầu
          </span>
        )}
      </div>

      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <div>
          <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-[#c3a47b]/80">
            <Icon name="local_florist" className="text-[13px]" />
            Phiên sắp khép lại
          </p>
          <h3 className="mt-1.5 font-serif text-[23px] leading-tight text-[#f2f3ef] transition-colors group-hover:text-[#dbc39c]">
            {lot.product_title_snapshot}
          </h3>
          <p className="mt-2 line-clamp-2 max-w-[46ch] text-[11.5px] leading-relaxed text-white/45">
            {lot.product_description_snapshot}
          </p>
        </div>

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-white/10 pt-4">
          <div>
            <p className="text-[9.5px] text-white/40">{lot.highest_amount ? 'Giá dẫn đầu' : 'Giá khởi điểm'}</p>
            <p className="mt-1 font-serif text-[24px] leading-none tabular-nums text-[#f4f5f1]">{vnd(leadingAmount(lot))}</p>
          </div>
          <div className="flex flex-col items-end gap-1.5 text-[10.5px] text-white/45">
            <span className="inline-flex items-center gap-1">
              <Icon name="gavel" className="text-[13px]" />
              <span className="tabular-nums text-white/75">{lot.bid_count}</span> lượt
            </span>
            <span className="inline-flex items-center gap-1 text-[#c3a47b]/85">
              Xem phiên
              <Icon name="arrow_forward" className="nx-lot-card-arrow text-[14px]" />
            </span>
          </div>
        </div>
      </div>
    </a>
  );
}

function GridLot({ lot, index }: { lot: Auction; index: number }) {
  return (
    <a
      href={'#/auctions/' + lot.id}
      className="nx-lot-card group flex flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[linear-gradient(170deg,rgba(35,42,31,0.85),rgba(22,27,20,0.92))]"
      style={{ animationDelay: `${index * 90}ms` }}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-black/40">
        <ProductImage
          src={lot.image_ref_snapshot}
          alt={lot.product_title_snapshot}
          className="nx-lot-card-image h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(15,19,13,0.8)_100%)]" />
        <span className="absolute right-2 top-2 rounded-full border border-white/15 bg-black/55 px-2 py-0.5 text-[9.5px] tabular-nums text-[#f0e4cc] backdrop-blur-md">
          <MechanicalCountdown deadline={lot.ends_at} compact />
        </span>
        {lot.highest_amount && (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full border border-[#c3a47b]/30 bg-[#c3a47b]/20 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.1em] text-[#dbc39c]">
            <span className="h-1 w-1 rounded-full bg-[#c3a47b]" />
            Dẫn đầu
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="line-clamp-1 font-serif text-[15px] leading-snug text-[#f2f3ef] transition-colors group-hover:text-[#dbc39c]">
          {lot.product_title_snapshot}
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2">
          <div>
            <p className="text-[8px] uppercase tracking-[0.12em] text-white/32">{lot.highest_amount ? 'Giá dẫn đầu' : 'Giá khởi điểm'}</p>
            <p className="mt-0.5 font-serif text-[15px] tabular-nums text-[#f4f5f1]">{vnd(leadingAmount(lot))}</p>
          </div>
          <span className="inline-flex items-center gap-1 pb-0.5 text-[10px] text-white/42">
            <Icon name="gavel" className="text-[12px]" />
            <span className="tabular-nums">{lot.bid_count}</span> lượt
          </span>
        </div>
      </div>
    </a>
  );
}
