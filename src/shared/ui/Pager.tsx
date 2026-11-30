import { Icon } from './Icon';
import { pageNumbers } from '../lib/pageNumbers';

interface Props {
  page: number;
  onPage: (page: number) => void;
  /** Number of pages, when the server tells it. Without it the numbers grow as the user moves forward. */
  total?: number;
  hasNext?: boolean;
  disabled?: boolean;
  label?: string;
  className?: string;
}

const STEP = 'inline-flex items-center gap-1 px-3 min-h-11 rounded-lg bg-surface-container-low text-on-surface-variant font-label-md text-label-md hover:text-primary disabled:opacity-40 disabled:hover:text-on-surface-variant';
const NUMBER = 'min-w-11 min-h-11 px-2 rounded-lg flex items-center justify-center font-label-lg text-label-lg tabular-nums';

export function Pager({ page, onPage, total, hasNext = false, disabled = false, label = 'Phân trang', className = '' }: Props) {
  const last = total != null ? Math.max(total - 1, page, 0) : page + (hasNext ? 1 : 0);
  const next = total != null ? page < total - 1 : hasNext;
  return (
    <nav aria-label={label} className={`flex flex-wrap items-center gap-2 ${className}`}>
      <button type="button" className={STEP} disabled={disabled || page === 0} onClick={() => onPage(page - 1)}><Icon name="chevron_left" className="text-[16px]" />Trang trước</button>
      {pageNumbers(page, last).map((n, i) => n === null
        ? <span key={'gap' + i} className="px-1 text-outline" aria-hidden="true">…</span>
        : n === page
          ? <span key={n} className={`${NUMBER} bg-primary text-on-primary`} aria-current="page" aria-label={`Trang ${n + 1}`}>{n + 1}</span>
          : <button key={n} type="button" className={`${NUMBER} bg-surface-container-low text-on-surface-variant hover:text-primary disabled:opacity-40`} disabled={disabled} aria-label={`Trang ${n + 1}`} onClick={() => onPage(n)}>{n + 1}</button>)}
      <button type="button" className={STEP} disabled={disabled || !next} onClick={() => onPage(page + 1)}>Trang sau<Icon name="chevron_right" className="text-[16px]" /></button>
    </nav>
  );
}
