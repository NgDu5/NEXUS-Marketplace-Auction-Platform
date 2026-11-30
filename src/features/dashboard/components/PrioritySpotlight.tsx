import { useState } from 'react';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';
import { TruncatedText } from '../../../shared/ui/TruncatedText';
import { BentoCard } from './BentoCard';
import { ArcGaugeCountdown } from './BentoCharts';

export type SpotlightTone = 'gold' | 'emerald' | 'coral' | 'muted';

export interface SpotlightEntry {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  tone: SpotlightTone;
  metricLabel: string;
  metricValue: string;
  helperText?: string;
  startsAt?: string | null;
  endsAt?: string | null;
  isScheduled?: boolean;
  urgent?: boolean;
  gaugeTopLabel?: string;
  gaugeFallback?: string;
  imageRef?: string | null;
  icon?: string;
  ctaLabel: string;
  ctaTo: string;
  detailTo?: string;
}

const TONE_STYLES: Record<SpotlightTone, { cls: string; dot: string }> = {
  gold: {
    cls: 'border-[#D4B483]/45 bg-[#D4B483]/15 text-[#DBC39C]',
    dot: 'bg-[#D4B483] nx-live-dot',
  },
  emerald: {
    cls: 'border-[#7DA88F]/45 bg-[#7DA88F]/15 text-[#A7D3B8]',
    dot: 'bg-[#7DA88F]',
  },
  coral: {
    cls: 'border-[#E0644F]/50 bg-[#E0644F]/16 text-[#F7BDB2]',
    dot: 'bg-[#E0644F] nx-live-dot',
  },
  muted: {
    cls: 'border-white/20 bg-white/[0.06] text-white/75',
    dot: 'bg-white/50',
  },
};

export function PrioritySpotlight({
  eyebrow,
  heading,
  allTo,
  allLabel = 'Xem tất cả',
  items,
  emptyIcon = 'task_alt',
  emptyTitle,
  emptyDescription,
  emptyCtaLabel,
  emptyCtaTo,
}: {
  eyebrow: string;
  heading: string;
  allTo: string;
  allLabel?: string;
  items: readonly SpotlightEntry[];
  emptyIcon?: string;
  emptyTitle: string;
  emptyDescription: string;
  emptyCtaLabel: string;
  emptyCtaTo: string;
}) {
  const [selectedId, setSelectedId] = useState<string>('');
  const active = items.find((i) => i.id === selectedId) ?? items[0];

  return (
    <BentoCard ariaLabel={heading} testId="bento-spotlight" to={allTo} className="h-full p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <TruncatedText
            as="p"
            text={eyebrow}
            className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4B483]"
          />
          <h2 className="mt-0.5 min-w-0 font-serif text-[22px] leading-snug text-[#F4F5F1]">
            <TruncatedText text={heading} />
          </h2>
        </div>
        <Link
          to={allTo}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#D4B483] transition-colors group-hover:text-[#EFE0C3] hover:text-[#EFE0C3]"
        >
          {allLabel}
          <Icon name="arrow_forward" className="text-[14px] transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      </div>

      {!active ? (
        <div className="my-auto flex flex-col items-center justify-center py-10 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#D4B483]/25 bg-[#D4B483]/10 text-[#D4B483]">
            <Icon name={emptyIcon} className="text-[22px]" />
          </div>
          <p className="font-serif text-[18px] text-[#F4F5F1]">{emptyTitle}</p>
          <p className="mt-1.5 max-w-[26ch] text-[12px] leading-relaxed text-white/50">{emptyDescription}</p>
          <Link
            to={emptyCtaTo}
            onClick={(e) => e.stopPropagation()}
            className="sylva-btn-liquid mt-5 !h-10 !px-5 !text-[11px]"
          >
            {emptyCtaLabel}
          </Link>
        </div>
      ) : (
        <div className="mt-4 flex min-w-0 flex-1 flex-col justify-between gap-4">
          {/* Quick Switcher Strip */}
          {items.length > 1 && (
            <div
              className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar"
              role="tablist"
              aria-label={heading}
            >
              {items.map((item) => {
                const selected = item.id === active.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={item.title}
                    title={item.title}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(item.id);
                    }}
                    className={`relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border transition-all duration-200 ${
                      selected
                        ? 'scale-105 border-[#D4B483] bg-[#D4B483]/20 text-[#D4B483] ring-2 ring-[#D4B483]/45 shadow-[0_0_14px_rgba(212,180,131,0.35)]'
                        : 'border-white/15 bg-white/[0.04] text-white/60 opacity-70 hover:border-[#D4B483]/50 hover:opacity-100'
                    }`}
                  >
                    {item.imageRef ? (
                      <ProductImage src={item.imageRef} alt={item.title} className="h-full w-full object-cover" />
                    ) : (
                      <Icon name={item.icon ?? 'priority_high'} className="text-[19px]" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Cross-fade Spotlight Content */}
          <div key={active.id} className="nx-watchlist-fade flex w-full min-w-0 flex-1 flex-col items-center justify-between gap-4 text-center">
            <ArcGaugeCountdown
              startsAt={active.startsAt}
              endsAt={active.endsAt}
              isScheduled={active.isScheduled}
              topLabel={active.gaugeTopLabel}
              fallbackText={active.gaugeFallback}
              urgent={active.urgent}
            />

            <div className="flex w-full min-w-0 flex-col items-center gap-2">
              <span
                className={`inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-semibold tracking-wide ${
                  TONE_STYLES[active.tone].cls
                }`}
              >
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${TONE_STYLES[active.tone].dot}`} />
                <TruncatedText text={active.badge} />
              </span>

              <Link
                to={active.detailTo ?? active.ctaTo}
                onClick={(e) => e.stopPropagation()}
                className="block w-full min-w-0 max-w-full font-serif text-[20px] leading-snug text-[#F4F5F1] transition-colors hover:text-[#D4B483]"
              >
                <TruncatedText text={active.title} />
              </Link>

              <TruncatedText
                as="p"
                text={active.subtitle}
                className="w-full text-[11px] uppercase tracking-[0.14em] text-white/45"
              />
            </div>

            <div className="w-full min-w-0 rounded-2xl border border-[#D4B483]/18 bg-[#0B0F0D]/55 p-4">
              <TruncatedText
                as="p"
                text={active.metricLabel}
                className="text-[10.5px] uppercase tracking-[0.16em] text-white/45"
              />
              <TruncatedText
                as="p"
                text={active.metricValue}
                className="mt-1 font-serif text-[26px] leading-snug tabular-nums text-[#F4F5F1] sm:text-[28px]"
              />
              {active.helperText && (
                <TruncatedText
                  as="p"
                  text={active.helperText}
                  className="mt-1.5 text-[11px] text-white/55"
                />
              )}

              <Link
                to={active.ctaTo}
                onClick={(e) => e.stopPropagation()}
                className="sylva-btn-liquid group/cta mt-3.5 !h-11 w-full !px-4 !text-[12px]"
              >
                <TruncatedText text={active.ctaLabel} className="min-w-0" />
                <Icon name="arrow_forward" className="shrink-0 text-[16px] transition-transform duration-300 group-hover/cta:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </BentoCard>
  );
}
