import type { ReconciliationKind } from '../types';

const filters: [ReconciliationKind, string][] = [
  ['all', 'Tất cả'],
  ['payment', 'Thanh toán'],
  ['shipping', 'Vận chuyển'],
  ['case', 'Hồ sơ quá hạn'],
];

export function ExceptionLanes({ kind, setKind }: { kind: ReconciliationKind; setKind: (kind: ReconciliationKind) => void }) {
  return <div className="flex flex-wrap gap-2" role="group" aria-label="Nhóm công việc">
    {filters.map(([value, label]) => <button key={value} type="button" aria-pressed={kind === value} onClick={() => setKind(value)}
      className={`min-h-11 ${kind === value ? 'nx-btn' : 'nx-btn-secondary'}`}>{label}</button>)}
  </div>;
}
