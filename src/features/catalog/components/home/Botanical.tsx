import type { CSSProperties } from 'react';
import { useDrawnOnce } from '../../../../shared/hooks/useDrawnOnce';

const GOLD = '#c3a47b';
const SAGE = '#8f9a82';

interface OrnamentProps {
  className?: string;
  /** Stroke opacity; ornaments behind text must stay faint. */
  opacity?: number;
  sway?: 'base' | 'tip' | false;
}

/** A fine engraved fern frond: curved stem with paired curved pinnae and olive secondary veins. */
export function FernOrnament({ className = '', opacity = 0.45, sway = false }: OrnamentProps) {
  const { ref, drawn } = useDrawnOnce<SVGSVGElement>();
  return (
    <svg
      ref={ref}
      className={`nx-botanical ${sway === 'base' ? 'nx-sway' : sway === 'tip' ? 'nx-sway-slow' : ''} ${className}`}
      data-drawn={drawn}
      viewBox="0 0 120 260"
      fill="none"
      stroke={GOLD}
      strokeOpacity={opacity}
      strokeWidth="0.85"
      strokeLinecap="round"
      aria-hidden="true"
      style={{ '--dash': 640 } as CSSProperties}
    >
      <path d="M60 258C60 258 58 190 60 140C62 96 70 56 84 18" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const y = 228 - i * 25;
        const spread = 30 - i * 2.5;
        return (
          <g key={i}>
            <path d={`M60 ${y}c-${spread} -4 -${spread + 6} -14 -${spread + 10} -22`} />
            <path d={`M60 ${y}c${spread} -4 ${spread + 6} -14 ${spread + 10} -22`} />
            {i < 5 && (
              <>
                <path
                  d={`M${60 - spread * 0.45} ${y - 5}c-4 -5 -6 -9 -7 -13`}
                  stroke={SAGE}
                  strokeOpacity={opacity * 0.65}
                  strokeWidth="0.65"
                />
                <path
                  d={`M${60 + spread * 0.45} ${y - 5}c4 -5 6 -9 7 -13`}
                  stroke={SAGE}
                  strokeOpacity={opacity * 0.65}
                  strokeWidth="0.65"
                />
              </>
            )}
          </g>
        );
      })}
      <path d="M84 18c6 -6 14 -8 20 -6" strokeOpacity={opacity * 0.7} />
    </svg>
  );
}

/** A delicate engraved branch with veined leaves, olive accents, and fine buds. */
export function BranchOrnament({ className = '', opacity = 0.4, sway = false }: OrnamentProps) {
  const { ref, drawn } = useDrawnOnce<SVGSVGElement>();
  return (
    <svg
      ref={ref}
      className={`nx-botanical ${sway === 'base' ? 'nx-sway' : sway === 'tip' ? 'nx-sway-slow' : ''} ${className}`}
      data-drawn={drawn}
      viewBox="0 0 220 120"
      fill="none"
      stroke={GOLD}
      strokeOpacity={opacity}
      strokeWidth="0.85"
      strokeLinecap="round"
      aria-hidden="true"
      style={{ '--dash': 480 } as CSSProperties}
    >
      <path d="M4 112C48 104 96 82 132 54C160 32 190 18 216 14" />
      <path d="M54 96c-4 -14 4 -26 18 -30c2 14 -6 26 -18 30Z" />
      <path d="M56 94l12 -20" strokeOpacity={opacity * 0.55} strokeWidth="0.6" />
      <path d="M96 76c-2 -14 8 -25 22 -27c0 14 -9 24 -22 27Z" />
      <path d="M98 74l15 -18" strokeOpacity={opacity * 0.55} strokeWidth="0.6" />
      <path d="M134 50c0 -13 10 -23 24 -23c-1 13 -11 22 -24 23Z" />
      <path d="M78 88c8 -12 20 -16 32 -12c-8 11 -20 15 -32 12Z" stroke={SAGE} strokeOpacity={opacity * 0.85} />
      <path d="M166 32c8 -10 19 -13 30 -9c-8 10 -19 13 -30 9Z" stroke={SAGE} strokeOpacity={opacity * 0.85} />
      <circle cx="210" cy="12" r="2.2" />
      <circle cx="195" cy="21" r="1.4" stroke={SAGE} strokeOpacity={opacity * 0.9} />
    </svg>
  );
}

/** A fine five-petal botanical blossom with restrained drift option. */
export function BlossomOrnament({
  className = '',
  opacity = 0.45,
  drift = false,
}: OrnamentProps & { drift?: boolean }) {
  return (
    <svg
      className={`${drift ? 'nx-blossom-drift' : ''} ${className}`}
      viewBox="0 0 48 48"
      fill="none"
      stroke={GOLD}
      strokeOpacity={opacity}
      strokeWidth="0.85"
      aria-hidden="true"
    >
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse key={deg} cx="24" cy="15.5" rx="5.2" ry="8.8" transform={`rotate(${deg} 24 24)`} />
      ))}
      <circle cx="24" cy="24" r="2.4" strokeOpacity={opacity * 1.4} />
      <circle cx="24" cy="24" r="0.9" fill={GOLD} fillOpacity={opacity * 1.2} stroke="none" />
    </svg>
  );
}

/** Restrained architectural corner ornament with engraved leaf sprig for vitrines and panels. */
export function BotanicalCorner({
  className = '',
  opacity = 0.45,
  flipX = false,
  flipY = false,
}: {
  className?: string;
  opacity?: number;
  flipX?: boolean;
  flipY?: boolean;
}) {
  const scale = `${flipX ? -1 : 1}, ${flipY ? -1 : 1}`;
  return (
    <svg
      className={className}
      viewBox="0 0 44 44"
      fill="none"
      stroke={GOLD}
      strokeOpacity={opacity}
      strokeWidth="0.85"
      strokeLinecap="round"
      aria-hidden="true"
      style={{ transform: `scale(${scale})` }}
    >
      <path d="M2 22V6a4 4 0 0 1 4-4h16" />
      <path d="M7 15c1-5 5-8 10-8-1 5-5 8-10 8Z" stroke={SAGE} strokeOpacity={opacity * 0.95} />
      <circle cx="6" cy="6" r="1.2" fill={GOLD} fillOpacity={opacity} stroke="none" />
    </svg>
  );
}

/** Small engraved leaf emblem reusable in section headers, badges, and trust accents. */
export function LeafEmblem({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16.5 3.5C11.2 3.7 6.8 6.4 4.8 11.4c-.6 1.5-.9 3.1-1 4.8 1.7-.1 3.3-.4 4.8-1 5-2 7.7-6.4 7.9-11.7Z" />
      <path d="M3.8 16.2L12.5 7.5" strokeOpacity="0.65" />
      <path d="M8.4 11.6L8 8.7" strokeOpacity="0.55" />
      <path d="M10.4 9.6L13.3 10" strokeOpacity="0.55" />
    </svg>
  );
}

/** Fine organic ornamental divider between landing sections: hairlines opening around engraved leaves. */
export function BotanicalDivider({ className = '', label }: { className?: string; label?: string }) {
  const { ref, drawn } = useDrawnOnce<SVGSVGElement>();
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <svg
        ref={ref}
        className="nx-botanical h-7 flex-1"
        data-drawn={drawn}
        viewBox="0 0 420 32"
        preserveAspectRatio="none"
        fill="none"
        stroke={GOLD}
        strokeOpacity="0.26"
        strokeWidth="0.9"
        strokeLinecap="round"
        aria-hidden="true"
        style={{ '--dash': 480 } as CSSProperties}
      >
        <path d="M0 16H176" />
        <path d="M244 16H420" />
        <path d="M176 16c9 0 14 -8 24 -8c6 0 9 4 10 8" strokeOpacity="0.55" />
        <path d="M244 16c-9 0 -14 -8 -24 -8c-6 0 -9 4 -10 8" strokeOpacity="0.55" />
        <path d="M188 22c14 3 30 3 44 0" stroke={SAGE} strokeOpacity="0.4" />
        <circle cx="210" cy="16" r="2" strokeOpacity="0.65" />
      </svg>
      {label && <span className="nx-eyebrow shrink-0 text-[10px] text-[#c3a47b]/75">{label}</span>}
      {label && <span className="h-px flex-1 bg-[#c3a47b]/20" aria-hidden="true" />}
    </div>
  );
}

interface FireflySpec {
  left: string;
  top: string;
  size: number;
  variant: 'a' | 'b' | 'c';
  duration: string;
  delay: string;
  peak: number;
  dx: string;
  dy: string;
  desktopOnly?: boolean;
}

const createPrng = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

const FIREFLIES: readonly FireflySpec[] = (() => {
  const rand = createPrng(20261126);
  const variants: readonly ('a' | 'b' | 'c')[] = ['a', 'b', 'c'];
  return Array.from({ length: 44 }, (_, idx) => {
    const left = (4 + rand() * 91).toFixed(1) + '%';
    const top = (8 + rand() * 79).toFixed(1) + '%';
    const size = Number((2 + rand() * 2).toFixed(1));
    const duration = `${(2 + rand() * 4).toFixed(2)}s`;
    const delayVal = (rand() * 7.4 - 4.4).toFixed(2);
    const peak = Number((0.76 + rand() * 0.24).toFixed(2));
    const dx = `${Math.round(rand() * 46 - 23)}px`;
    const dy = `${Math.round(-(12 + rand() * 28))}px`;
    return {
      left,
      top,
      size,
      variant: variants[Math.floor(rand() * variants.length)],
      duration,
      delay: `${delayVal}s`,
      peak,
      dx,
      dy,
      desktopOnly: idx >= 28,
    };
  });
})();

/** Randomized twinkling gold fireflies drifting independently across the Hero botanical stage (CSS-only, reduced-motion safe). */
export function GoldenDust({ className = '' }: { className?: string }) {
  return (
    <div
      data-testid="hero-fireflies"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {FIREFLIES.map((ff, idx) => (
        <span
          key={idx}
          className={`nx-firefly nx-firefly--${ff.variant} ${ff.desktopOnly ? 'hidden md:block' : ''}`}
          style={
            {
              left: ff.left,
              top: ff.top,
              width: `${ff.size}px`,
              height: `${ff.size}px`,
              animationDelay: ff.delay,
              animationDuration: ff.duration,
              '--ff-peak': ff.peak,
              '--ff-dx': ff.dx,
              '--ff-dy': ff.dy,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
