import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { holdOrderPayout, holdTargetQuery, holdsQuery, programEffects, releaseHold, reviewSeller, sellerQueueQuery } from '../api';
import { ApiError } from '../../../shared/api/client';
import { labels } from '../../../shared/lib/labels';
import type { HoldRow, SellerRow } from '../types';
import { time, vnd } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { OpsHeader } from '../../../shared/ui/OpsHeader';
import { ReasonAction } from '../../../shared/ui/ReasonAction';

const STATUS_TABS: [string, string][] = [['VERIFIED', 'Đã xác minh'], ['REJECTED', 'Bị từ chối'], ['NONE', 'Đã thu hồi']];
const VERIFICATION_LABELS = Object.fromEntries(STATUS_TABS);
const KIND: Record<string, string> = { VIOLATION: 'Vi phạm', HIGH_VALUE_REVIEW: 'Đơn giá trị lớn', DAILY_LIMIT_REVIEW: 'Vượt doanh số ngày' };

/** Sellers are verified when staff approve their application; here staff set a trust level by hand or withdraw a verification. */
export function StaffSellersPage() {
  const [status, setStatus] = useState('VERIFIED');
  const q = useQuery(sellerQueueQuery(status));
  const rows = q.data ?? [];
  return <>
    <OpsHeader title="Cấp tin cậy người bán" lead="Người bán được xác minh ngay khi hồ sơ đăng ký bán hàng được duyệt. Cấp tin cậy tự tăng theo lịch sử bán hàng; nhân viên có thể đặt cấp thủ công hoặc thu hồi xác minh khi cần." />
    <div className="flex gap-2 mb-4" role="tablist">{STATUS_TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={status === k} onClick={() => setStatus(k)} className={status === k ? 'nx-btn h-9 px-4' : 'nx-btn-secondary h-9 px-4'}>{l}</button>)}</div>
    <QueryState pending={q.isPending} error={q.error} onRetry={() => void q.refetch()} empty={!rows.length} emptyText="Không có người bán trong mục này.">
      <ul className="flex flex-col gap-4" data-testid="seller-queue">{rows.map((r) => <SellerItem key={r.seller_id} r={r} />)}</ul>
    </QueryState>
  </>;
}

function SellerItem({ r }: { r: SellerRow }) {
  const [level, setLevel] = useState('');
  const [enhanced, setEnhanced] = useState(false);
  return <li className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-3" data-seller={r.seller_id}>
    <div className="flex flex-wrap items-center gap-2"><strong className="font-headline-sm text-headline-sm">{r.name}</strong><span className="text-on-surface-variant [overflow-wrap:anywhere]">{r.email}</span><Badge value={r.verification_status} label={VERIFICATION_LABELS[r.verification_status] ?? 'Chưa xác minh'} /><span className="nx-chip bg-surface-container-highest">Cấp {r.level}</span><span className="text-on-surface-variant font-label-sm text-label-sm">{r.completed_orders} đơn hoàn tất{r.requested_at ? ' · yêu cầu ' + time(r.requested_at) : ''}</span></div>
    <div className="flex flex-wrap items-end gap-3">
      <label className="nx-label">Đặt cấp thủ công<select className="nx-input h-10" value={level} onChange={(e) => setLevel(e.target.value)}><option value="">Theo lịch sử</option><option value="0">Cấp 0</option><option value="1">Cấp 1</option><option value="2">Cấp 2</option><option value="3">Cấp 3</option></select></label>
      <label className="flex cursor-pointer items-center gap-2.5 font-label-md text-label-md"><Checkbox checked={enhanced} onChange={(e) => setEnhanced(e.target.checked)} />Đã nộp giấy tờ (xác minh nâng cao)</label>
      <ActionButton icon="verified" refresh={programEffects} successText={r.verification_status === 'VERIFIED' ? 'Đã cập nhật cấp.' : 'Đã xác minh lại.'} work={() => reviewSeller(r.seller_id, { decision: 'APPROVE', enhanced: enhanced || undefined, levelOverride: level || undefined, note: 'Hồ sơ đầy đủ' })}>{r.verification_status === 'VERIFIED' ? 'Lưu cấp' : 'Xác minh lại'}</ActionButton>
      {r.verification_status !== 'VERIFIED' && <ReasonAction icon="block" refresh={programEffects} minLength={5} submitLabel="Từ chối" placeholder="Lý do từ chối (tối thiểu 5 ký tự)" work={(note) => reviewSeller(r.seller_id, { decision: 'REJECT', note })}>Từ chối</ReasonAction>}
      {r.verification_status === 'VERIFIED' &&<ReasonAction icon="undo" refresh={programEffects} minLength={5} submitLabel="Thu hồi" placeholder="Lý do thu hồi (tối thiểu 5 ký tự)" work={(note) => reviewSeller(r.seller_id, { decision: 'REVOKE', note })}>Thu hồi xác minh</ReasonAction>}
    </div>
  </li>;
}

/** Hold the money of one order, found by the code everyone sees (NX-…), never by an internal id. The order is shown before the hold so the wrong one is not held. */
function HoldByCode() {
  const [input, setInput] = useState('');
  const [code, setCode] = useState('');
  const found = useQuery(holdTargetQuery(code));
  const order = code && found.data ? found.data : null;
  const missing = code !== '' && found.error instanceof ApiError && found.error.status === 404;
  return <section className="rounded-xl bg-surface-container-low p-5 mb-6 flex flex-col gap-3" data-testid="hold-form">
    <h2 className="font-headline-sm text-headline-sm">Giữ tiền một đơn</h2>
    <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setCode(input.trim()); }}>
      <label className="nx-label min-w-0 w-full sm:max-w-xs">Mã đơn hàng<input className="nx-input h-11 w-full min-w-0" value={input} maxLength={80} onChange={(e) => { setInput(e.target.value); setCode(''); }} placeholder="Ví dụ NX-18F0E35A-E6B" /></label>
      <button type="submit" className="nx-btn-secondary min-h-11 px-4" disabled={!input.trim()}>Tìm đơn</button>
    </form>
    {missing && <p role="status" className="font-body-sm text-body-sm text-error">Không có đơn nào mang mã “{code}”. Kiểm tra lại mã ở trang đơn hàng.</p>}
    {code && found.error && !missing && <ErrorMessage error={found.error} />}
    {order && <div className="flex flex-col gap-2 rounded-lg bg-surface-container p-4" data-testid="hold-target">
      <p className="font-body-md text-body-md"><strong>{order.order_number}</strong> · {order.seller_name} · {vnd(order.total_amount)} · {labels[order.status] ?? order.status}</p>
      {order.released ? <p className="font-body-sm text-body-sm text-on-surface-variant">Tiền của đơn này đã giải ngân cho người bán nên không giữ được nữa.</p>
        : order.held ? <p className="font-body-sm text-body-sm text-on-surface-variant">Đơn này đang có khoản giữ vì vi phạm. Xem trong danh sách bên dưới.</p>
        : <ReasonAction icon="lock" refresh={programEffects} minLength={5} submitLabel="Giữ tiền" placeholder="Lý do giữ tiền (tối thiểu 5 ký tự)" work={(reason) => holdOrderPayout(order.id, reason).then(() => { setInput(''); setCode(''); })}>Giữ tiền đơn này</ReasonAction>}
    </div>}
  </section>;
}

/** Staff review of high-value orders and manual holds on a payout. */
export function StaffPayoutHoldsPage() {
  const [state, setState] = useState<'OPEN' | 'CLOSED'>('OPEN');
  const q = useQuery(holdsQuery(state));
  const rows = q.data ?? [];
  return <>
    <OpsHeader title="Giữ tiền & duyệt giải ngân" lead="Giữ tiền là tạm chưa trả tiền bán cho người bán của một đơn để kiểm tra. Đơn giá trị lớn hoặc vượt doanh số ngày tự vào danh sách chờ; nhân viên cũng giữ được một đơn khi nghi có vi phạm." />
    <HoldByCode />
    <div className="flex flex-wrap gap-2 mb-4" role="tablist">{([['OPEN', 'Đang giữ / chờ kiểm tra'], ['CLOSED', 'Đã gỡ']] as const).map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={state === k} onClick={() => setState(k)} className={state === k ? 'nx-btn min-h-11 px-4' : 'nx-btn-secondary min-h-11 px-4'}>{l}</button>)}</div>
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
