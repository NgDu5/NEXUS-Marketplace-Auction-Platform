import type { PickupAddress } from '../types';
import { ErrorMessage } from '../../../shared/ui/Feedback';

export function PickupForm({ edit, formKey, busy, error, onSubmit, onCancel }: {
  edit: PickupAddress | null; formKey: number; busy: boolean; error: Error | null; onSubmit: (e: React.FormEvent<HTMLFormElement>) => void; onCancel: () => void;
}) {
  return (
      <section className="rounded-xl bg-surface-container-low p-6 h-fit"><h2 className="font-headline-sm text-headline-sm mb-4">{edit ? 'Sửa địa điểm' : 'Thêm địa điểm lấy hàng'}</h2>
        <form id="pickup-form" key={formKey} className="flex flex-col gap-4" onSubmit={onSubmit}>
          <label className="nx-label">Tên địa điểm *<input name="label" required defaultValue={edit?.label ?? ''} className="nx-input" /></label>
          <label className="nx-label">Người liên hệ *<input name="contactName" required defaultValue={edit?.contact_name ?? ''} className="nx-input" autoComplete="name" /></label>
          <label className="nx-label">Số điện thoại *<input name="contactPhone" required pattern="0[0-9]{9}" inputMode="tel" defaultValue={edit?.contact_phone ?? ''} className="nx-input" autoComplete="tel" /></label>
          <label className="nx-label">Địa chỉ tại Việt Nam *<textarea name="address" required rows={3} defaultValue={edit?.address_line ?? ''} className="nx-input" /></label>
          <ErrorMessage error={error} />
          <div className="flex gap-2"><button type="submit" disabled={busy} className="nx-btn">{busy ? 'Đang lưu…' : edit ? 'Lưu thay đổi' : 'Thêm địa điểm'}</button>{edit && <button type="button" className="nx-btn-secondary" onClick={onCancel}>Hủy sửa</button>}</div>
          <p className="font-body-sm text-body-sm text-on-surface-variant">Không thể ngừng dùng địa điểm mặc định — hãy chuyển mặc định trước.</p>
        </form></section>
  );
}
