import type { Adjustment } from '../hooks/useAdjustment';
import { Eq } from './Eq';
import { Icon } from '../../../shared/ui/Icon';

export function LedgerInvariant({ preview }: { preview: Adjustment['preview'] }) {
  const { O, R, delta, O2, A2, blocked } = preview;
  return (
    <section className="xl:col-span-8 xl:row-start-2 rounded-xl bg-surface-container-low p-6" aria-label="Phương trình bất biến giữ chỗ"><div className="flex items-center justify-between gap-2 mb-4"><h2 className="font-headline-md text-headline-md flex items-center gap-2"><Icon name="balance" className="text-primary" />Phương trình bất biến giữ chỗ (Ledger Invariant)</h2><span className="font-label-sm text-label-sm text-outline uppercase">O' ≥ R</span></div><div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-center"><Eq label="Tồn thực tế mới (O')" value={O2} sub={`${O} + (${delta})`} /><Eq label="Cam kết giữ chỗ (R)" value={R} sub="Đơn/phiên" /><Eq label="Khả dụng mới (A')" value={A2} sub="O' − R" tone={A2 < 0 ? 'text-error' : 'text-tertiary'} /><Eq label="Trạng thái khóa" value={blocked ? 'CHẶN' : 'HỢP LỆ'} sub="O' ≥ R" tone={blocked ? 'text-error' : 'text-tertiary'} /></div></section>
  );
}
