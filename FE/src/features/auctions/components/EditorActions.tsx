import type { SellerAuction } from '../types';
import { time } from '../../../shared/lib/format';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function EditorActions({ draft, productId, busy, error, onSave }: { draft: SellerAuction | undefined; productId: string; busy: 'draft' | 'schedule' | null; error: Error | null; onSave: (schedule: boolean) => void }) {
  return (
    <>
        <ErrorMessage error={error} />
        <div className="rounded-xl bg-surface-container-low p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"><p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-2"><Icon name="history" className="text-[18px]" />{draft ? `Nháp tạo lúc ${time(draft.created_at)}` : 'Chưa lưu'}</p><div className="flex flex-wrap gap-2"><button type="button" className="nx-btn-secondary h-12" disabled={busy !== null || !productId} onClick={() => onSave(false)}>{busy === 'draft' ? 'Đang lưu…' : 'Lưu bản nháp (không giữ kho)'}</button><button type="button" className="nx-btn h-12" disabled={busy !== null || !productId} onClick={() => onSave(true)} data-testid="schedule-auction"><Icon name="send" className="text-[18px]" />{busy === 'schedule' ? 'Đang lên lịch…' : 'Lưu & lên lịch phiên'}</button></div></div>
    </>
  );
}
