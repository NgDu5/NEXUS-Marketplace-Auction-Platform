import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react';
import type { DailyMetric, WinRateComparisonPoint } from '../model';
import { vnd } from '../../../shared/lib/format';
import { MechanicalCountdown } from '../../../shared/ui/MechanicalCountdown';

/** Minimalist 7-day vertical bar chart for spending, revenue, GMV, or ticket volume. */
export function SevenDayBarChart({
  data,
  subtitle = '7 ngày gần nhất',
  formatValue = (amount: number) => vnd(amount),
}: {
  data: readonly DailyMetric[];
  subtitle?: string;
  formatValue?: (amount: number, item: DailyMetric) => string;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.amount));

  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-4 min-w-0 items-center justify-between gap-2 text-[10px] text-white/45">
        <span className="truncate">{subtitle}</span>
        {hoverIdx !== null && data[hoverIdx] && (
          <span className="max-w-[60%] truncate text-right font-mono text-[#D4B483] tabular-nums">
            {data[hoverIdx].label}: {formatValue(data[hoverIdx].amount, data[hoverIdx])}
          </span>
        )}
      </div>
      <div className="grid h-24 grid-cols-7 items-end gap-2 pt-2">
        {data.map((d, idx) => {
          const pct = d.amount > 0 ? Math.max(14, Math.round((d.amount / max) * 100)) : 8;
          const isActive = d.amount > 0;
          return (
            <div
              key={d.key}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="flex h-full flex-col items-center justify-end gap-1.5"
            >
              <div className="flex w-full flex-1 items-end">
                <div
                  className={`nx-chart-bar w-full rounded-t-md transition-opacity ${
                    isActive
                      ? 'bg-gradient-to-t from-[#9E7D52]/85 to-[#D4B483]'
                      : 'bg-white/[0.08]'
                  }`}
                  style={{ height: `${pct}%`, animationDelay: `${idx * 55}ms` }}
                  title={`${d.label}: ${formatValue(d.amount, d)}`}
                />
              </div>
              <span className="text-[10px] text-white/45">{d.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Dual-tone thin SVG line chart comparing two time-series metrics. */
export function WinRateLineChart({
  data,
  legendA = 'Tham gia',
  legendB = 'Chốt thắng',
}: {
  data: readonly WinRateComparisonPoint[];
  legendA?: string;
  legendB?: string;
}) {
  const width = 240;
  const height = 84;
  const padX = 8;
  const padY = 10;
  const maxY = Math.max(1, ...data.flatMap((d) => [d.participated, d.won]));

  const buildPath = (values: readonly number[]) =>
    values
      .map((v, i) => {
        const x = padX + (i / Math.max(1, values.length - 1)) * (width - padX * 2);
        const y = height - padY - (v / maxY) * (height - padY * 2);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const participatedPath = buildPath(data.map((d) => d.participated));
  const wonPath = buildPath(data.map((d) => d.won));

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-4 text-[10px] text-white/55">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-3 rounded-full bg-[#D4B483]" />
          {legendA}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-3 rounded-full bg-[#7DA88F]" />
          {legendB}
        </span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-24 w-full overflow-visible" aria-hidden="true">
        <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <line x1={padX} y1={height / 2} x2={width - padX} y2={height / 2} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" strokeWidth="1" />
        <path
          d={participatedPath}
          fill="none"
          stroke="#D4B483"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="nx-chart-line"
          style={{ '--line-len': 340 } as CSSProperties}
        />
        <path
          d={wonPath}
          fill="none"
          stroke="#7DA88F"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="nx-chart-line"
          style={{ '--line-len': 340 } as CSSProperties}
        />
      </svg>
      <div className="flex justify-between px-1 text-[10px] text-white/40">
        {data.map((d, i) => (
          <span key={i}>{d.label}</span>
        ))}
      </div>
    </div>
  );
}

/** Weekly activity column chart. */
export function WeeklyBidBarChart({ data }: { data: readonly DailyMetric[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="grid h-24 grid-cols-7 items-end gap-2 pt-3">
      {data.map((d, idx) => {
        const pct = d.count > 0 ? Math.max(16, Math.round((d.count / max) * 100)) : 8;
        const isPeak = d.count > 0 && d.count === max;
        return (
          <div key={d.key} className="flex h-full flex-col items-center justify-end gap-1.5">
            <div className="flex w-full flex-1 flex-col items-center justify-end gap-1">
              {d.count > 0 && <span className="text-[9px] font-mono text-[#D4B483] tabular-nums">{d.count}</span>}
              <div
                className={`nx-chart-bar w-full rounded-t-md ${
                  isPeak
                    ? 'bg-gradient-to-t from-[#C3A47B] to-[#EFE0C3] shadow-[0_0_12px_rgba(212,180,131,0.3)]'
                    : d.count > 0
                      ? 'bg-[#D4B483]/55'
                      : 'bg-white/[0.08]'
                }`}
                style={{ height: `${pct}%`, animationDelay: `${idx * 55}ms` }}
                title={`${d.label}: ${d.count} lượt`}
              />
            </div>
            <span className="text-[10px] text-white/45">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Smooth cubic wave representing reliability / stability / SLA health trajectory. */
export function ReputationWaveChart({ points }: { points: readonly number[] }) {
  const gradId = useId();
  const width = 320;
  const height = 84;
  const padX = 6;
  const padY = 12;

  const coords = points.map((score, idx) => {
    const x = padX + (idx / Math.max(1, points.length - 1)) * (width - padX * 2);
    const norm = Math.max(0, Math.min(100, score)) / 100;
    const y = height - padY - norm * (height - padY * 2);
    return { x, y };
  });

  const linePath = coords.reduce((acc, pt, idx, arr) => {
    if (idx === 0) return `M${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    const prev = arr[idx - 1];
    const cx = ((prev.x + pt.x) / 2).toFixed(1);
    return `${acc} C${cx},${prev.y.toFixed(1)} ${cx},${pt.y.toFixed(1)} ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }, '');

  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${height} L${coords[0].x.toFixed(1)},${height} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-24 w-full overflow-hidden" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(212, 180, 131, 0.34)" />
          <stop offset="100%" stopColor="rgba(212, 180, 131, 0.0)" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke="#D4B483"
        strokeWidth="2"
        strokeLinecap="round"
        className="nx-chart-line"
        style={{ '--line-len': 420 } as CSSProperties}
      />
    </svg>
  );
}

/** 240° Champagne Gold SVG Arc Gauge with real-time countdown or priority readout centered inside. */
export function ArcGaugeCountdown({
  startsAt,
  endsAt,
  serverTime,
  isScheduled = false,
  topLabel,
  fallbackText,
  urgent = false,
}: {
  startsAt?: string | null;
  endsAt?: string | null;
  serverTime?: string;
  isScheduled?: boolean;
  topLabel?: string;
  fallbackText?: string;
  urgent?: boolean;
}) {
  const gradId = useId();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const hasDeadline = !!endsAt && !Number.isNaN(Date.parse(endsAt));
  const isOverdue = hasDeadline && !isScheduled && Date.parse(endsAt!) <= now;

  const progress = useMemo(() => {
    if (!hasDeadline) return urgent ? 0.92 : 0.68;
    const serverMs = serverTime ? Date.parse(serverTime) : NaN;
    const refNow = Number.isNaN(serverMs) ? now : serverMs;
    const end = Date.parse(endsAt!);
    const start = startsAt && !Number.isNaN(Date.parse(startsAt)) ? Date.parse(startsAt) : end - 86_400_000;
    if (end <= start) return 0.65;
    if (isScheduled) {
      const rem = Math.max(0, start - refNow);
      return Math.min(1, Math.max(0.12, 1 - rem / 86_400_000));
    }
    const remainingRatio = (end - refNow) / (end - start);
    return Math.min(1, Math.max(0.08, remainingRatio));
  }, [hasDeadline, startsAt, endsAt, serverTime, isScheduled, now, urgent]);

  // 240-degree arc from 150deg to 390deg around (100, 100), radius 76
  const r = 76;
  const cx = 100;
  const cy = 100;
  const startAngle = (150 * Math.PI) / 180;
  const totalSweep = (240 * Math.PI) / 180;
  const endAngle = startAngle + totalSweep;

  const arcPoint = (angle: number) => ({
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  });

  const p0 = arcPoint(startAngle);
  const pEnd = arcPoint(endAngle);
  const trackD = `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} A ${r} ${r} 0 1 1 ${pEnd.x.toFixed(2)} ${pEnd.y.toFixed(2)}`;
  const arcLength = r * totalSweep;
  const dashOffset = arcLength * (1 - progress);

  return (
    <div className="relative mx-auto flex h-44 w-52 items-center justify-center">
      <svg viewBox="0 0 200 175" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={urgent || isOverdue ? '#B8503F' : '#9E7D52'} />
            <stop offset="50%" stopColor={urgent || isOverdue ? '#E0644F' : '#D4B483'} />
            <stop offset="100%" stopColor={urgent || isOverdue ? '#F5BDB2' : '#F0DEC0'} />
          </linearGradient>
        </defs>
        <path
          d={trackD}
          fill="none"
          stroke={urgent || isOverdue ? 'rgba(224, 100, 79, 0.18)' : 'rgba(212, 180, 131, 0.14)'}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d={trackD}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={arcLength}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-3">
        <span className={`text-[9.5px] font-medium uppercase tracking-[0.2em] ${urgent || isOverdue ? 'text-[#F5BDB2]' : 'text-[#D4B483]/85'}`}>
          {topLabel ?? (isScheduled ? 'Mở phiên sau' : isOverdue ? 'Quá hạn xử lý' : 'Còn lại')}
        </span>
        <div className="mt-1 font-serif text-[20px] font-medium text-[#F4F5F1]">
          {hasDeadline && !isOverdue ? (
            <MechanicalCountdown deadline={isScheduled ? startsAt : endsAt} serverTime={serverTime} compact />
          ) : (
            <span className="font-mono text-[15px] tracking-wide text-[#F5BDB2]">{fallbackText ?? (isOverdue ? 'Cần xử lý gấp' : 'Ưu tiên ngay')}</span>
          )}
        </div>
      </div>
    </div>
  );
}
