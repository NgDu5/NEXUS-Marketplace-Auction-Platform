import { Icon } from '../../../../shared/ui/Icon';

export function HomeHero() {
  return (
    <section className="relative w-full overflow-hidden pt-10 pb-12 lg:pt-16 lg:pb-24">
      <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-secondary-container/40 via-transparent to-transparent" />
      <div className="max-w-[1240px] mx-auto px-gutter-mobile md:px-gutter relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <h1 className="font-display-lg-mobile text-display-lg-mobile md:font-headline-xl md:text-headline-xl lg:text-[44px] lg:leading-[54px] text-on-surface font-normal">Những tuyệt tác, chờ một chủ nhân.</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl leading-relaxed">Khám phá hiện vật độc bản, mua ngay hoặc tham gia phiên đấu giá cùng NEXUS.</p>
          <div className="flex flex-wrap items-center gap-space-md pt-2">
            <a href="#spotlight-lot" onClick={(e) => { e.preventDefault(); document.getElementById('spotlight-lot')?.scrollIntoView({ behavior: 'smooth' }); }} className="inline-flex items-center justify-center gap-2 px-6 h-12 rounded bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider hover:bg-primary-container transition-colors"><Icon name="explore" className="text-[18px]" />Khám phá phiên đấu hôm nay</a>
          </div>
        </div>
        <div className="lg:col-span-5 relative">
          <div className="relative rounded-xl overflow-hidden shadow-2xl bg-surface-container border border-surface-variant/60 group">
            <div className="aspect-[4/3] w-full relative">
              <img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" src="/assets/stitch/remote/36186cab8564b424.webp" alt="Không gian phòng đấu giá riêng tư nửa đêm" />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/20 to-transparent" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
