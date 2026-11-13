import type { ExceptionKind } from '../model';
import { Icon } from '../../../shared/ui/Icon';

const LANES: [ExceptionKind, string, string, string][] = [['payment', 'Thanh toán chưa rõ', 'UNKNOWN — chờ đối soát', 'hourglass_top'], ['review', 'Đối soát tài chính', 'Tiền về muộn / thu thừa', 'fact_check'], ['label', 'Vận đơn bất thường', 'Tạo nhãn chưa rõ / thất bại', 'qr_code_2'], ['delivery', 'Giao thất bại', 'DELIVERY_FAILED', 'report']];

export function ExceptionLanes({ kind, setKind, count }: { kind: ExceptionKind; setKind: (kind: ExceptionKind) => void; count: (k: ExceptionKind) => number }) {
  return (
    <>
    <h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md flex items-center gap-2 mb-4"><Icon name="hub" className="text-primary" />Phân làn ngoại lệ</h2>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">{LANES.map(([k, title, sub, icon]) => { const n = count(k); return <button key={title} type="button" aria-pressed={kind === k} onClick={() => setKind(kind === k ? 'all' : k)} className={`rounded-xl p-4 text-left flex flex-col gap-2 ${kind === k ? 'bg-primary/15 ring-1 ring-primary' : 'bg-surface-container-low hover:bg-surface-container'}`}><div className="flex justify-between"><Icon name={icon} className={n ? 'text-primary' : 'text-outline'} /><span className={`nx-chip ${n ? 'bg-error-container/40 text-error' : 'bg-surface-container-highest text-on-surface-variant'}`}>{n} việc</span></div><p className="font-label-lg text-label-lg">{title}</p><p className="font-body-sm text-body-sm text-on-surface-variant">{sub}</p></button>; })}</div>
    </>
  );
}
