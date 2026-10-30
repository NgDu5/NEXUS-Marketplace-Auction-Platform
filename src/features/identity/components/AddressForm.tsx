import { useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { addressKeys, provincesQuery, saveAddress, wardsQuery } from '../api';
import type { Address } from '../types';
import { useAction } from '../../../shared/hooks/useAction';
import { ErrorMessage } from '../../../shared/ui/Feedback';

export function AddressForm({ address, defaultName = '', defaultPhone = '', first = false, onDone, onCancel }: {
  address?: Address; defaultName?: string; defaultPhone?: string; first?: boolean; onDone?: (saved: Address) => void; onCancel?: () => void;
}) {
  const [province, setProvince] = useState(address?.province_code ?? '');
  const [ward, setWard] = useState(address?.ward_code ?? '');
  const provinces = useQuery(provincesQuery());
  const wards = useQuery(wardsQuery(province));
  const action = useAction([addressKeys.all]);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? '').trim();
    action.mutate(async () => {
      const saved = await saveAddress(address?.id ?? null, {
        label: text('label'), recipientName: text('recipientName'), recipientPhone: text('recipientPhone'), provinceCode: province, wardCode: ward, streetLine: text('streetLine'),
        makeDefault: first || f.get('makeDefault') === 'on',
      });
      onDone?.(saved);
      return saved;
    });
  };
  return <form className="grid grid-cols-1 sm:grid-cols-2 gap-4" onSubmit={submit} data-testid="address-form">
    <label className="nx-label">Nhãn (Nhà riêng, Văn phòng…)<input className="nx-input" name="label" defaultValue={address?.label ?? ''} required maxLength={100} /></label>
    <label className="nx-label">Người nhận<input className="nx-input" name="recipientName" defaultValue={address?.recipient_name ?? defaultName} required minLength={2} maxLength={150} autoComplete="name" /></label>
    <label className="nx-label">Điện thoại nhận<input className="nx-input" name="recipientPhone" defaultValue={address?.recipient_phone ?? defaultPhone} required inputMode="tel" pattern="0[0-9]{9}" autoComplete="tel" /></label>
    <label className="nx-label">Tỉnh / thành phố
      <select className="nx-input" name="province" value={province} onChange={(e) => { setProvince(e.target.value); setWard(''); }} required>
        <option value="">— Chọn —</option>
        {(provinces.data ?? []).map((p) => <option key={p.code} value={p.code} disabled={!p.supported}>{p.name}{p.supported ? '' : ' (chưa hỗ trợ giao)'}</option>)}
      </select></label>
    <label className="nx-label">Phường / xã
      <select className="nx-input" name="ward" value={ward} onChange={(e) => setWard(e.target.value)} required disabled={!province}>
        <option value="">{province ? '— Chọn —' : 'Chọn tỉnh trước'}</option>
        {(wards.data ?? []).map((w) => <option key={w.code} value={w.code}>{w.name}</option>)}
      </select></label>
    <label className="nx-label sm:col-span-2">Số nhà, tên đường<input className="nx-input" name="streetLine" defaultValue={address?.street_line ?? ''} required minLength={5} maxLength={200} autoComplete="address-line1" placeholder="12 Nguyễn Huệ" /></label>
    {!first && <label className="sm:col-span-2 flex items-center gap-2 font-body-sm text-body-sm"><input type="checkbox" name="makeDefault" defaultChecked={address?.is_default ?? false} />Đặt làm địa chỉ mặc định</label>}
    <div className="sm:col-span-2 flex flex-col gap-2">
      <ErrorMessage error={action.error} />
      {(provinces.error || wards.error) && <ErrorMessage error={(provinces.error ?? wards.error) as Error} />}
      <div className="flex gap-2 justify-end">
        {onCancel && <button type="button" className="nx-btn-ghost" onClick={onCancel}>Hủy</button>}
        <button type="submit" className="nx-btn" disabled={action.isPending || !province || !ward}>{action.isPending ? 'Đang lưu…' : address ? 'Lưu địa chỉ' : 'Thêm địa chỉ'}</button>
      </div>
    </div>
  </form>;
}
