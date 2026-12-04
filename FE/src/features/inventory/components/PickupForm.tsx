import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { provincesQuery, wardsQuery } from '../../identity/api';
import type { PickupAddress } from '../types';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { nameProblem, phoneProblem, streetProblem } from '../../identity/addressRules';
import { useFieldProblems } from '../../identity/hooks/useFieldProblems';

const bare = (name: string) => name.replace(/^(Thành phố|Tỉnh|Phường|Xã|Đặc khu)\s+/u, '');
const sortByBareName = (a: { name: string }, b: { name: string }) => bare(a.name).localeCompare(bare(b.name), 'vi') || a.name.localeCompare(b.name, 'vi');

/** The pickup point takes the same province / ward pickers as the buyer's address book, so the carrier gets an address it can route. */
export function PickupForm({ edit, formKey, busy, error, onSubmit, onCancel }: {
  edit: PickupAddress | null; formKey: number; busy: boolean; error: Error | null; onSubmit: (e: React.FormEvent<HTMLFormElement>) => void; onCancel: () => void;
}) {
  const [province, setProvince] = useState(edit?.province_code ?? '');
  const [ward, setWard] = useState(edit?.ward_code ?? '');
  const provinces = useQuery(provincesQuery());
  const wards = useQuery(wardsQuery(province));
  const provinceList = useMemo(() => [...(provinces.data ?? [])].sort(sortByBareName), [provinces.data]);
  const wardList = useMemo(() => [...(wards.data ?? [])].sort(sortByBareName), [wards.data]);
  const legacy = !!edit && !edit.province_code;
  const checks = useFieldProblems({ contactName: nameProblem, contactPhone: phoneProblem, streetLine: streetProblem });
  return (
      <section className="rounded-xl bg-surface-container-low p-6 h-fit"><h2 className="font-headline-sm text-headline-sm mb-4">{edit ? 'Sửa địa điểm' : 'Thêm địa điểm lấy hàng'}</h2>
        <form id="pickup-form" key={formKey} className="flex flex-col gap-4" onSubmit={(e) => { if (checks.checkAll(e.currentTarget)) onSubmit(e); else e.preventDefault(); }}>
          <label className="nx-label">Tên địa điểm *<input name="label" required defaultValue={edit?.label ?? ''} className="nx-input" /></label>
          <label className="nx-label">Người liên hệ *<input name="contactName" required defaultValue={edit?.contact_name ?? ''} className="nx-input" autoComplete="name" {...checks.field('contactName')} />{checks.message('contactName')}</label>
          <label className="nx-label">Số điện thoại *<input name="contactPhone" required inputMode="tel" maxLength={10} defaultValue={edit?.contact_phone ?? ''} className="nx-input" autoComplete="tel" {...checks.field('contactPhone')} />{checks.message('contactPhone')}</label>
          {legacy && <p className="font-body-sm text-body-sm text-on-surface-variant rounded-lg bg-surface-container p-3" data-testid="pickup-legacy">Địa chỉ đang lưu là chữ tự do: “{edit?.address_line}”. Hãy chọn tỉnh / thành phố và phường / xã bên dưới để đơn vị vận chuyển lấy hàng đúng nơi và báo phí đúng.</p>}
          <label className="nx-label">Tỉnh / thành phố *
            <select className="nx-input" name="provinceCode" value={province} onChange={(e) => { setProvince(e.target.value); setWard(''); }} required disabled={provinces.isPending} data-testid="pickup-province">
              <option value="">{provinces.isPending ? 'Đang tải…' : 'Chọn tỉnh / thành phố'}</option>
              {provinceList.map((p) => <option key={p.code} value={p.code} disabled={!p.supported}>{p.name}{p.supported ? '' : ' (chưa hỗ trợ giao)'}</option>)}
            </select></label>
          <label className="nx-label">Phường / xã *
            <select className="nx-input" name="wardCode" value={ward} onChange={(e) => setWard(e.target.value)} required disabled={!province || wards.isPending} data-testid="pickup-ward">
              <option value="">{!province ? 'Chọn tỉnh / thành phố trước' : wards.isPending ? 'Đang tải…' : 'Chọn phường / xã'}</option>
              {wardList.map((w) => <option key={w.code} value={w.code}>{w.name}</option>)}
            </select></label>
          <label className="nx-label">Số nhà, tên đường *<input name="streetLine" required maxLength={200} defaultValue={edit?.street_line ?? ''} className="nx-input" autoComplete="address-line1" placeholder="Ví dụ: 25 Nguyễn Huệ" {...checks.field('streetLine')} />{checks.message('streetLine')}</label>
          <ErrorMessage error={error} />
          {(provinces.error || wards.error) && <ErrorMessage error={(provinces.error ?? wards.error) as Error} />}
          <div className="flex gap-2"><button type="submit" disabled={busy || !province || !ward} className="nx-btn">{busy ? 'Đang kiểm tra địa chỉ…' : edit ? 'Lưu thay đổi' : 'Thêm địa điểm'}</button>{edit && <button type="button" className="nx-btn-secondary" onClick={onCancel}>Hủy sửa</button>}</div>
          <p className="font-body-sm text-body-sm text-on-surface-variant">Không thể ngừng dùng địa điểm mặc định — hãy chuyển mặc định trước. Đơn vị vận chuyển lấy hàng tại địa điểm mặc định của bạn.</p>
        </form></section>
  );
}
