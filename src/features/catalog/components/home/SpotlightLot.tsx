import { useState } from 'react';
import type { Auction } from '../../../auctions/types';
import { big, vnd } from '../../../../shared/lib/format';
import { go } from '../../../../shared/lib/navigation';
import { Countdown } from '../../../../shared/ui/Countdown';
import { Icon } from '../../../../shared/ui/Icon';
import { Link } from '../../../../shared/ui/Link';
import { ProductImage } from '../../../../shared/ui/ProductImage';

export function SpotlightLot({
  spotlight,
  lead,
  next,
  pending,
  error,
}: {
  spotlight: Auction | undefined;
  lead: string | null;
  next: bigint;
  pending: boolean;
  error: Error | null;
}) {
  const [draft, setDraft] = useState('');
  const amount = draft || next.toString();

  return (
    <section className="w-full px-4 sm:px-6 relative z-10">
      <div className="max-w-[1240px] mx-auto">
        {/* Section Header */}
        <div className="text-center md:text-left mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium tracking-[0.2em] text-[#c3a47b] uppercase mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#c3a47b] animate-ping" />
            Spotlight Lot • Phiên Tâm Điểm
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#f4f5f1]">
            {spotlight ? spotlight.product_title_snapshot : 'Không Gian Đấu Giá Độc Bản'}
          </h2>
        </div>

        {/* Loading State */}
        {pending && (
          <div className="sylva-card-glass p-12 text-center flex flex-col items-center justify-center gap-4">
            <span className="w-8 h-8 rounded-full border-2 border-[#c3a47b] border-t-transparent animate-spin" />
            <p className="text-white/60 font-light text-sm tracking-wide">Đang đồng bộ dữ liệu phòng đấu giá…</p>
          </div>
        )}

        {/* Empty / Error / Offline Graceful State */}
        {!pending && (!spotlight || error) && (
          <div className="sylva-card-glass p-8 sm:p-12 text-center relative overflow-hidden">
            <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#c3a47b]/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[#383b34]/40 blur-3xl" />

            <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 mx-auto flex items-center justify-center text-[#c3a47b] mb-4 shadow-lg">
              <Icon name="hourglass_empty" className="text-[28px]" />
            </div>

            <h3 className="font-serif text-2xl text-[#f4f5f1] font-normal mb-2">
              Phiên đấu giá hiện đang trong khoảng lặng chuẩn bị
            </h3>
            <p className="text-white/60 text-sm max-w-lg mx-auto leading-relaxed mb-6">
              Các tuyệt tác mới đang được giám định và lên lịch xuất hiện. Quý khách có thể xem trước các sản phẩm độc bản mua ngay hoặc đăng ký thông báo khi phiên tiếp theo mở.
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="auctions"
                className="sylva-btn-liquid !h-11 !px-6 text-xs flex items-center gap-1.5"
              >
                <Icon name="schedule" className="text-[18px]" />
                <span>Xem lịch tất cả phiên đấu giá</span>
              </Link>
              <Link
                to="catalog"
                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-medium tracking-wide transition-all border border-white/10"
              >
                Khám phá bộ sưu tập
              </Link>
            </div>
          </div>
        )}

        {/* Active Auction Showcase */}
        {!pending && spotlight && (
          <div className="sylva-card-glass overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-2xl">
            {/* Artifact Image Showcase */}
            <div className="lg:col-span-6 relative bg-black/40 min-h-[340px] lg:min-h-[480px] p-8 flex items-center justify-center">
              <div className="absolute top-5 left-5 z-10 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-[#c3a47b]/20 text-[#dbc39c] border border-[#c3a47b]/30 text-xs font-semibold tracking-wider uppercase flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#c3a47b] animate-pulse" />
                  {spotlight.status === 'ACTIVE' ? 'Đang diễn ra' : 'Sắp mở'}
                </span>
                <span className="px-3 py-1 rounded-full bg-white/10 text-white/90 border border-white/10 text-xs font-medium">
                  {spotlight.condition_snapshot === 'USED' ? 'Đã qua lưu truyền' : 'Bảo quản nguyên bản'}
                </span>
              </div>
              <ProductImage
                src={spotlight.image_ref_snapshot}
                alt={spotlight.product_title_snapshot}
                className="w-full max-h-[380px] object-contain drop-shadow-2xl transition-transform duration-700 hover:scale-105"
              />
            </div>

            {/* Auction Bidding Information */}
            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6 bg-gradient-to-b from-white/[0.02] to-transparent">
              <div className="border-b border-white/10 pb-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] tracking-[0.25em] text-[#c3a47b] uppercase font-semibold">
                      GIÁM ĐỊNH & BẢO HỘ BỞI NEXUS
                    </span>
                    <h3 className="font-serif text-2xl sm:text-3xl text-[#f4f5f1] font-normal mt-1">
                      {spotlight.product_title_snapshot}
                    </h3>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-white/60">Người ủy thác:</span>
                      <span className="text-xs text-[#dbc39c] font-medium">{spotlight.seller_name}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-white/50 tracking-wider uppercase block">Thời gian còn lại</span>
                    <Countdown
                      deadline={spotlight.ends_at}
                      className="font-serif text-xl sm:text-2xl text-[#c3a47b] tracking-wider font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Price Details */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-black/30 p-3.5 rounded-2xl border border-white/5">
                  <span className="text-white/50 block">Khởi điểm</span>
                  <span className="font-serif text-base text-white/90 mt-1 block">{vnd(spotlight.starting_price)}</span>
                </div>
                <div className="bg-black/30 p-3.5 rounded-2xl border border-white/5">
                  <span className="text-white/50 block">Bước giá tối thiểu</span>
                  <span className="font-serif text-base text-white/90 mt-1 block">+{vnd(spotlight.bid_increment)}</span>
                </div>
              </div>

              {/* Leading Bid Highlight */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-[#c3a47b]/15 to-transparent border border-[#c3a47b]/30 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-[#dbc39c] uppercase tracking-wider font-semibold">
                    {spotlight.highest_amount ? 'Mức giá dẫn đầu hiện tại' : 'Giá khởi điểm phòng đấu'}
                  </span>
                  <p className="font-serif text-3xl sm:text-4xl text-[#f4f5f1] font-semibold mt-1">
                    {vnd(lead)}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs font-medium">
                  {spotlight.bid_count} lượt ra giá
                </span>
              </div>

              {/* Quick Bid Form & Action */}
              <div className="flex flex-col gap-3">
                <div className="flex items-stretch gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-xs font-serif">₫</span>
                    <input
                      inputMode="numeric"
                      value={new Intl.NumberFormat('vi-VN').format(big(amount))}
                      onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, '').slice(0, 9))}
                      className="w-full bg-black/40 border border-white/15 focus:border-[#c3a47b] rounded-full py-2.5 pl-8 pr-12 text-sm text-white focus:outline-none"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 text-[10px] uppercase">
                      VND
                    </span>
                  </div>
                  {[100000n, 500000n].map((d) => (
                    <button
                      key={String(d)}
                      type="button"
                      onClick={() => setDraft((big(amount) + d).toString())}
                      className="px-3.5 bg-white/5 hover:bg-white/15 text-white text-xs rounded-full border border-white/10 transition-colors"
                    >
                      +{String(d / 1000n)}k
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => go(`auctions/${spotlight.id}?amount=${amount}`)}
                  className="sylva-btn-liquid w-full flex items-center justify-center gap-2"
                >
                  <Icon name="gavel" className="text-[20px]" />
                  Vào phòng đấu trực tiếp
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
