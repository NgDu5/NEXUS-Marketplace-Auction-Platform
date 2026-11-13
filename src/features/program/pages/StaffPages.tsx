import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { holdOrderPayout, holdsQuery, programEffects, releaseHold, reviewSeller, sellerQueueQuery } from '../api';
import type { HoldRow, SellerRow } from '../types';
import { time, vnd } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { OpsHeader } from '../../../shared/ui/OpsHeader';
import { ReasonAction } from '../../../shared/ui/ReasonAction';

const STATUS_TABS: [string, string][] = [['VERIFIED', 'Đã xác minh'], ['REJECTED', 'Bị từ chối'], ['NONE', 'Đã thu hồi']];
const KIND: Record<string, string> = { VIOLATION: 'Vi phạm', HIGH_VALUE_REVIEW: 'Đơn giá trị lớn', DAILY_LIMIT_REVIEW: 'Vượt doanh số ngày' };

/** Sellers are verified when staff approve their application; here staff set a trust level by hand or withdraw a verification. */
export function StaffSellersPage() {
  const [status, setStatus] = useState('VERIFIED');
  const q = useQuery(sellerQueueQuery(status));
  const rows = q.data ?? [];
  return <>
    <OpsHeader title="Cấp tin cậy người bán" lead="Người bán được xác minh ngay khi hồ sơ đăng ký bán hàng được duyệt. Cấp tin cậy tự tăng theo lịch sử bán hàng; nhân viên có thể đặt cấp thủ công hoặc thu hồi xác minh khi cần." />
    <div className="flex gap-2 mb-4" role="tablist">{STATUS_TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={status === k} onClick={() => setStatus(k)} className={status === k ? 'nx-btn h-9 px-4' : 'nx-btn-secondary h-9 px-4'}>{l}</button>)}</div>
    <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText="Không có người bán trong mục này.">
      <ul className="flex flex-col gap-4" data-testid="seller-queue">{rows.map((r) => <SellerItem key={r.seller_id} r={r} />)}</ul>
    </QueryState>
  </>;
}

function SellerItem({ r }: { r: SellerRow }) {
  const [level, setLevel] = useState('');
  const [enhanced, setEnhanced] = useState(false);
  return <li className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-3" data-seller={r.seller_id}>
    <div className="flex flex-wrap items-center gap-2"><strong className="font-headline-sm text-headline-sm">{r.name}</strong><span className="text-on-surface-variant">{r.email}</span><Badge value={r.verification_status} /><span className="nx-chip bg-surface-container-highest">Cấp {r.level}</span><span className="text-on-surface-variant font-label-sm text-label-sm">{r.completed_orders} đơn hoàn tất{r.requested_at ? ' · yêu cầu ' + time(r.requested_at) : ''}</span></div>
    <div className="flex flex-wrap items-end gap-3">
      <label className="nx-label">Đặt cấp thủ công<select className="nx-input h-10" value={level} onChange={(e) => setLevel(e.target.value)}><option value="">Theo lịch sử</option><option value="0">Cấp 0</option><option value="1">Cấp 1</option><option value="2">Cấp 2</option><option value="3">Cấp 3</option></select></label>
      <label className="flex items-center gap-2 font-label-md text-label-md"><input type="checkbox" checked={enhanced} onChange={(e) => setEnhanced(e.target.checked)} />Đã nộp giấy tờ (xác minh nâng cao)</label>
      <ActionButton icon="verified" refresh={programEffects} successText={r.verification_status === 'VERIFIED' ? 'Đã cập nhật cấp.' : 'Đã xác minh lại.'} work={() => reviewSeller(r.seller_id, { decision: 'APPROVE', enhanced: enhanced || undefined, levelOverride: level || undefined, note: 'Hồ sơ đầy đủ' })}>{r.verification_status === 'VERIFIED' ? 'Lưu cấp' : 'Xác minh lại'}</ActionButton>
      {r.verification_status !== 'VERIFIED' && <ReasonAction icon="block" refresh={programEffects} minLength={5} submitLabel="Từ chối" placeholder="Lý do từ chối (tối thiểu 5 ký tự)" work={(note) => reviewSeller(r.seller_id, { decision: 'REJECT', note })}>Từ chối</ReasonAction>}
      {r.verification_status === 'VERIFIED' &&<ReasonAction icon="undo" refresh={programEffects} minLength={5} submitLabel="Thu hồi" placeholder="Lý do thu hồi (tối thiểu 5 ký tự)" work={(note) => reviewSeller(r.seller_id, { decision: 'REVOKE', note })}>Thu hồi xác minh</ReasonAction>}
    </div>
  </li>;
}

/** Staff review of high-value orders and manual holds on a payout. */
export function StaffPayoutHoldsPage() {
  const [state, setState] = useState<'OPEN' | 'CLOSED'>('OPEN');
  const q = useQuery(holdsQuery(state));
  const rows = q.data ?? [];
  const [orderId, setOrderId] = useState('');
  return <>
    <OpsHeader title="Giữ tiền & duyệt giải ngân" lead="Đơn giá trị lớn hoặc vượt doanh số ngày chờ nhân viên kiểm tra bằng chứng trước khi giải ngân. Nhân viên cũng có thể giữ tiền một đơn khi phát hiện vi phạm." />
    <section className="rounded-xl bg-surface-container-low p-5 mb-6 flex flex-wrap items-end gap-3" data-testid="hold-form"><label className="nx-label">Mã đơn cần giữ tiền (UUID)<input className="nx-input h-10 w-80" value={orderId} onChange={(e) => setOrderId(e.target.value.trim())} placeholder="Dán mã đơn từ trang chi tiết đơn" /></label>
      {orderId && <ReasonAction icon="lock" refresh={programEffects} minLength={5} submitLabel="Giữ tiền" placeholder="Lý do giữ tiền (tối thiểu 5 ký tự)" work={(reason) => holdOrderPayout(orderId, reason).then(() => setOrderId(''))}>Giữ tiền đơn này</ReasonAction>}</section>
    <div className="flex gap-2 mb-4" role="tablist">{([['OPEN', 'Đang giữ / chờ kiểm tra'], ['CLOSED', 'Đã gỡ']] as const).map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={state === k} onClick={() => setState(k)} className={state === k ? 'nx-btn h-9 px-4' : 'nx-btn-secondary h-9 px-4'}>{l}</button>)}</div>
    <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText="Không có khoản nào.">
      <ul className="flex flex-col gap-4" data-testid="hold-queue">{rows.map((h) => <HoldItem key={h.id} h={h} />)}</ul>
    </QueryState>
  </>;
}

function HoldItem({ h }: { h: HoldRow }) {
  return <li className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-2" data-hold={h.id}>
    <div className="flex flex-wrap items-center gap-2"><Link to={'operations/orders/' + h.order_id} className="text-primary hover:underline font-headline-sm text-headline-sm">{h.order_number}</Link><Badge value={h.kind} label={KIND[h.kind]} /><span className="tabular-nums">{vnd(h.goods_amount)}</span><span className="text-on-surface-variant">{h.seller_name}</span>{h.open_case && <Badge value="OPEN_CASE" label="Có khiếu nại đang mở" />}</div>
    <p className="font-body-sm text-body-sm text-on-surface-variant">{h.reason}</p>
    <p className="font-label-sm text-label-sm text-outline">Từ {time(h.placed_at)} · ảnh đóng gói {h.packing_photos} · ảnh mở hộp {h.unboxing_photos}{h.released_at ? ' · gỡ ' + time(h.released_at) + (h.release_note ? ': ' + h.release_note : '') : ''}</p>
    {!h.released_at && <ReasonAction icon="lock_open" refresh={programEffects} optional={h.kind !== 'VIOLATION'} minLength={5} submitLabel="Gỡ khoản giữ" placeholder={h.kind === 'VIOLATION' ? 'Ghi chú khi gỡ (bắt buộc, tối thiểu 5 ký tự)' : 'Ghi chú (không bắt buộc)'} work={(note) => releaseHold(h.id, note)}>{h.kind === 'VIOLATION' ? 'Gỡ khoản giữ' : 'Duyệt giải ngân'}</ReasonAction>}
  </li>;
}
