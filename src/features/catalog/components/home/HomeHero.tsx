import { Icon } from '../../../../shared/ui/Icon';
import { Link } from '../../../../shared/ui/Link';

export function HomeHero() {
  return (
    <section className="relative w-full overflow-hidden min-h-[75vh] lg:min-h-[82vh] flex flex-col justify-center items-center py-20 lg:py-28">
      {/* Full-bleed artistic masterpiece background with cinematic lighting and vignettes */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          src="/assets/stitch/hero-masterpiece.webp"
          alt="Carnation, Lily, Lily, Rose - Kiệt tác hội họa"
          className="w-full h-full object-cover object-center filter brightness-[0.78] contrast-[1.08]"
        />
        {/* Top vignette to seamlessly transition with the navbar */}
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#12121c] via-[#12121c]/60 to-transparent" />
        {/* Center radial vignette for high-contrast typography focus */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(18,18,28,0.3)_0%,_rgba(18,18,28,0.78)_100%)]" />
        {/* Bottom smooth fade into the live auction section */}
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#12121c] via-[#12121c]/80 to-transparent" />
      </div>

      {/* Main Hero Content - Centered Majestic Composition */}
      <div className="relative z-10 max-w-[1240px] w-full mx-auto px-gutter-mobile md:px-gutter flex flex-col justify-center items-center text-center my-auto">
        {/* Centered Large Headline */}
        <h1 className="font-display-lg text-4xl sm:text-5xl md:text-6xl lg:text-[68px] lg:leading-[78px] text-white font-normal max-w-4xl tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] animate-fade-slide-up delay-100">
          Những tuyệt tác, chờ một chủ nhân.
        </h1>

        {/* Centered Subtitle */}
        <p className="font-body-lg text-body-lg text-on-surface-variant/95 max-w-2xl mx-auto leading-relaxed mt-6 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] animate-fade-slide-up delay-200">
          Khám phá hiện vật độc bản, mua ngay hoặc tham gia các phiên đấu giá trực tiếp cùng cộng đồng sưu tầm NEXUS.
        </p>

        {/* Pill-shaped Primary CTA directing to #/auctions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 animate-fade-slide-up delay-300">
          <Link
            to="auctions"
            className="group inline-flex items-center justify-center gap-2.5 px-8 h-12 rounded-full bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider font-bold shadow-2xl shadow-primary/25 hover:bg-primary-container active-press transition-all duration-300"
          >
            <Icon name="explore" className="text-[19px] transition-transform duration-300 group-hover:rotate-45" />
            Khám phá phiên đấu hôm nay
          </Link>
        </div>
      </div>
    </section>
  );
}
