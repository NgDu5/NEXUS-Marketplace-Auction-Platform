import { Link } from '../../../shared/ui/Link';

export function AuthVisualPanel({
  badge = 'Bảo Chứng Độc Bản VIP',
  title = 'Những tuyệt tác di sản, chờ đón một chủ nhân.',
  quote = 'Nơi lưu giữ, giám định và đấu giá các bảo vật vô giá với công nghệ xác thực nguồn gốc minh bạch.',
  image = '/landing-pages/inner-green-assets/card-auction.webp',
}: {
  badge?: string;
  title?: string;
  quote?: string;
  image?: string;
}) {
  return (
    <div className="relative w-full h-full min-h-[520px] rounded-[28px] overflow-hidden flex flex-col justify-between p-8 sm:p-10 border border-white/10 shadow-2xl">
      {/* Background artwork */}
      <img
        src={image}
        alt="NEXUS Living Vault Showcase"
        className="absolute inset-0 w-full h-full object-cover object-center scale-105 transition-transform duration-1000 hover:scale-110"
      />

      {/* Ambient gradients matching Image 3 twilight sunset glow */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#151912]/95 via-[#1b2118]/55 to-[#1c2219]/40 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(219,195,156,0.3)_0%,transparent_60%)] pointer-events-none" />

      {/* Top Emblem & Brand */}
      <div className="relative z-10 flex items-center justify-between">
        <Link
          to=""
          ariaLabel="Trang chủ Nexus"
          className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/15 shadow-sm hover:border-[#c3a47b]/40 hover:bg-black/60 transition-all cursor-pointer group"
        >
          <span className="w-6 h-6 rounded-full bg-[#c3a47b]/20 text-[#dbc39c] font-serif text-xs font-bold flex items-center justify-center border border-[#c3a47b]/40 group-hover:bg-[#c3a47b]/30">
            N
          </span>
          <span className="font-serif tracking-widest text-[11px] uppercase text-[#f2f3ef] font-medium group-hover:text-[#dbc39c] transition-colors">
            NEXUS VAULT
          </span>
        </Link>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-[10px] text-[#dbc39c] uppercase tracking-wider font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#c3a47b] animate-ping" />
          {badge}
        </span>
      </div>

      {/* Bottom Editorial Quote & Dots */}
      <div className="relative z-10 space-y-4">
        <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal text-[#f4f5f1] leading-snug tracking-tight">
          {title}
        </h3>
        <p className="text-white/70 text-xs sm:text-sm font-light leading-relaxed max-w-md">
          {quote}
        </p>

        {/* Carousel indicators & subtle quote badge */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <div className="flex items-center gap-2" aria-hidden="true">
            <span className="w-6 h-1.5 rounded-full bg-[#c3a47b]" />
            <span className="w-2 h-1.5 rounded-full bg-white/30" />
            <span className="w-2 h-1.5 rounded-full bg-white/30" />
          </div>
          <span className="text-[11px] text-white/50 font-serif italic">
            Living World 3D • Curated Antiques
          </span>
        </div>
      </div>
    </div>
  );
}

