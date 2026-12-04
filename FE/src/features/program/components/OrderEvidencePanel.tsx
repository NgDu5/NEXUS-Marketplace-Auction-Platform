import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { addEvidence, evidenceQuery, programKeys } from '../api';
import { time } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Icon } from '../../../shared/ui/Icon';
import { ProductImage } from '../../../shared/ui/ProductImage';
import { PhotoInput } from '../../../shared/ui/PhotoInput';

const LABEL = { PACKING: 'Ảnh đóng gói / bàn giao (người bán)', UNBOXING: 'Ảnh mở hộp (người mua)' } as const;

/**
 * Evidence photos of an order. The seller adds packing photos until the parcel is delivered, the buyer adds unboxing photos while the parcel is on its way or delivered.
 * Staff read both when they decide a complaint or release a high-value payout.
 */
export function OrderEvidencePanel({ orderId, status, buyer, seller }: { orderId: string; status: string; buyer: boolean; seller: boolean }) {
  const q = useQuery(evidenceQuery(orderId));
  const rows = q.data ?? [];
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState('');
  const kind = seller && ['PAID', 'PREPARING', 'IN_DELIVERY'].includes(status) ? 'PACKING' : buyer && ['IN_DELIVERY', 'DELIVERED'].includes(status) ? 'UNBOXING' : null;
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" aria-labelledby="evidence-h" data-testid="evidence">
    <h2 id="evidence-h" className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="photo_camera" className="text-primary" />Bằng chứng (ảnh)</h2>
    {!rows.length && <p className="font-body-sm text-body-sm text-on-surface-variant">Chưa có ảnh. Ảnh đóng gói và ảnh mở hộp giúp nhân viên xử lý nhanh khi có khiếu nại; đơn giá trị lớn bắt buộc có ảnh đóng gói trước khi tạo vận đơn.</p>}
    <ul className="grid grid-cols-2 md:grid-cols-4 gap-3">{rows.map((e) => <li key={e.id} className="flex flex-col gap-1"><ProductImage src={e.media_ref} alt={LABEL[e.kind]} className="w-full aspect-square rounded-lg object-cover bg-surface-container" /><span className="font-label-sm text-label-sm text-on-surface-variant">{LABEL[e.kind]}</span><span className="font-label-sm text-label-sm text-outline">{time(e.created_at)}{e.note ? ' · ' + e.note : ''}</span></li>)}</ul>
    {kind && <div className="flex flex-col gap-2 rounded-lg bg-surface-container p-4">
      <label className="nx-label">{kind === 'PACKING' ? 'Thêm ảnh đóng gói / bàn giao' : 'Thêm ảnh mở hộp'} (PNG, JPEG, WebP tối đa 2 MB)<PhotoInput accept="image/png,image/jpeg,image/webp" selectedName={file?.name} onChange={(e) => { setFile(e.currentTarget.files?.[0] ?? null); e.currentTarget.value = ''; }} /></label>
      <label className="nx-label">Ghi chú (không bắt buộc)<input className="nx-input h-10" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} /></label>
      {file && <ActionButton icon="upload" refresh={[programKeys.evidence(orderId)]} successText="Đã thêm ảnh." work={async () => { await addEvidence(orderId, kind, file, note.trim() || undefined); setFile(null); setNote(''); }}>Tải ảnh lên</ActionButton>}
    </div>}
  </section>;
}
