import { useState } from 'react';
import { useSession } from '../../identity/hooks/useSession';
import { pending } from '../../../shared/api/pending';
import { AUCTION_PURPOSE } from '../api';
import { pendingCreate, runCreate, type CreateResult } from '../createFlow';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function CreateRecoveryCard({ onDone }: { onDone: (r: CreateResult) => void }) {
  const { me } = useSession();
  const user = me?.id ?? '';
  const [op, setOp] = useState(() => pendingCreate(user));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  if (!op) return null;
  const retry = async () => { setBusy(true); setError(null); try { const r = await runCreate(user, op); setOp(null); onDone(r); } catch (e) { setError(e as Error); setOp(pendingCreate(user)); } finally { setBusy(false); } };
  return <div className="mb-6 rounded-xl border border-primary/40 bg-primary/10 p-4 flex flex-col gap-3" role="alert" data-testid="auction-recovery">
    <p className="font-label-lg text-label-lg flex items-center gap-2"><Icon name="sync_problem" className="text-primary" />Thao tác tạo{op.schedule ? ' & lên lịch' : ''} phiên trước chưa xác nhận kết quả</p>
    <p className="font-body-sm text-body-sm text-on-surface-variant">Gửi lại dùng đúng khóa và nội dung cũ (phiên chung đã chọn), nên không tạo nháp trùng và không giữ thêm hàng.{op.draftId ? ` Nháp đã tạo: ${op.draftId.slice(0, 8)}.` : ''}</p>
    <ErrorMessage error={error} />
    <div className="flex flex-wrap gap-2"><button type="button" className="nx-btn h-10" disabled={busy} onClick={() => void retry()}><Icon name="refresh" className="text-[18px]" />{busy ? 'Đang kiểm tra…' : 'Kiểm tra lại kết quả'}</button><button type="button" className="nx-btn-secondary h-10" onClick={() => { pending.clear(user, AUCTION_PURPOSE); setOp(null); }}>Bỏ, xem danh sách phiên</button></div>
  </div>;
}
