import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminCouponsKeys, couponReportQuery, couponsListQuery, deleteDraftCoupon, publishCoupon, shopCouponReportQuery, updateCoupon, updateShopCoupon, type AdminCoupon } from '../api';
import { CouponEditor } from '../components/CouponEditor';
import { isoToVnDay, lastDayOf } from '../couponForm';
import { vnd } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader } from '../../../shared/ui/OpsHeader';

const PHASE: Record<string, string> = { DRAFT: 'Bản nháp', RUNNING: 'Đang chạy', SOON: 'Sắp diễn ra', ENDED: 'Đã kết thúc', OFF: 'Tạm ngưng', USED_UP: 'Hết lượt', TEMPLATE: 'Tặng tự động' };
const ymd = (d: string) => d.split('-').reverse().join('/');
const dayOf = (iso: string) => ymd(isoToVnDay(iso));
const lastDayLabel = (iso: string) => ymd(lastDayOf(iso));
const GRANT: Record<string, string> = { SIGNUP: 'tặng khi đăng ký', FIRST_ORDER: 'tặng khi hoàn tất đơn đầu' };

/** Platform discount campaigns: write them as drafts, publish, pause, and see what they cost against the commission. */
export function AdminCouponsPage() { return <CouponManager shop={false} />; }

/** The seller manages the discount campaigns and shipping subsidies of their shop, for the whole shop or for one product. */
export function SellerCouponsPage() { return <CouponManager shop />; }

function CouponManager({ shop }: { shop: boolean }) {
  const [tab, setTab] = useState<'list' | 'report'>('list');
  const [editor, setEditor] = useState<{ editing: AdminCoupon | null } | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  return <>
    <OpsHeader title={shop ? 'Chiến dịch giảm giá của cửa hàng' : 'Chiến dịch giảm giá'} lead={shop ? 'Chiến dịch chỉ áp dụng trong cửa hàng của bạn, cho cả cửa hàng hoặc cho một sản phẩm. Soạn nháp, xem trước chi phí rồi phát hành; chiến dịch đã phát hành chỉ tạm ngưng được, điều khoản không đổi. Trạng thái tự chuyển theo ngày: sắp diễn ra, đang chạy, đã kết thúc. Hoa hồng tính trên tiền hàng sau mã cửa hàng. Khoản hỗ trợ phí vận chuyển được trừ riêng vào tiền thực nhận.' : 'Soạn nháp, xem trước chi phí rồi phát hành; mã đã phát hành chỉ tạm ngưng được, điều khoản không đổi. Mỗi đơn dùng tối đa một mã giảm tiền hàng của sàn, một mã giảm tiền hàng của cửa hàng và một mã hỗ trợ phí vận chuyển.'} />
    <div className="flex gap-2 mb-4" role="tablist">{([['list', 'Danh sách chiến dịch'], ['report', 'Chi phí khuyến mãi']] as const).map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={tab === k ? 'nx-btn h-10' : 'nx-btn-secondary h-10'}>{l}</button>)}</div>
    {tab === 'list' ? <>
      {saved && !editor && <div className="mb-4"><Notice tone="ok">{saved}</Notice></div>}
      {editor ? <CouponEditor key={editor.editing?.id ?? 'new'} shop={shop} editing={editor.editing} onDone={(message) => { setEditor(null); setSaved(message ?? null); }} />
        : <div className="mb-6"><button type="button" className="nx-btn" onClick={() => { setSaved(null); setEditor({ editing: null }); }}>Tạo chiến dịch mới</button></div>}
      <CouponList shop={shop} onEdit={(c) => { setSaved(null); setEditor({ editing: c }); }} />
    </> : shop ? <ShopReport /> : <Report />}
  </>;
}

function CouponList({ shop, onEdit }: { shop: boolean; onEdit: (c: AdminCoupon) => void }) {
  const q = useQuery(couponsListQuery(shop));
  const rows = q.data ?? [];
  return <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText="Chưa có chiến dịch nào.">
    <ul className="flex flex-col gap-2" data-testid="coupon-list">{rows.map((c) => <Row key={c.id} c={c} shop={shop} onEdit={onEdit} />)}</ul>
  </QueryState>;
}

function Row({ c, shop, onEdit }: { c: AdminCoupon; shop: boolean; onEdit: (c: AdminCoupon) => void }) {
  const refresh = [shop ? adminCouponsKeys.shop : adminCouponsKeys.list];
  return <li className="rounded-lg bg-surface-container-low p-4 flex flex-col gap-1.5" data-coupon={c.code} data-status={c.status}>
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <strong className="font-mono text-[14px]">{c.code}</strong><span className="nx-chip">{PHASE[c.phase] ?? c.phase}</span>{c.new_buyer_only && <span className="nx-chip">Khách mới</span>}{c.product_title && <span className="nx-chip">Sản phẩm: {c.product_title}</span>}
      <span className="font-label-md text-label-md text-on-surface-variant">Tên nội bộ: {c.title}</span>
      <span className="ml-auto flex flex-wrap gap-2">
        {c.status === 'DRAFT' && <>
          <button type="button" className="nx-btn-secondary h-9 px-3" onClick={() => onEdit(c)}>Sửa</button>
          <ActionButton refresh={refresh} className="nx-btn h-9 px-3" work={() => publishCoupon(shop, c.id)} successText={null}>Phát hành</ActionButton>
          <ActionButton refresh={refresh} className="nx-btn-ghost h-9 px-3" confirm="Xóa bản nháp này?" work={() => deleteDraftCoupon(shop, c.id)} successText={null}>Xóa</ActionButton>
        </>}
        {(c.status === 'ACTIVE' || c.status === 'SCHEDULED') && <ActionButton refresh={refresh} className="nx-btn-secondary h-9 px-3" work={() => (shop ? updateShopCoupon : updateCoupon)(c.id, { status: 'INACTIVE' })} successText={null}>Tạm ngưng</ActionButton>}
        {(c.status === 'INACTIVE') && <ActionButton refresh={refresh} className="nx-btn-secondary h-9 px-3" work={() => (shop ? updateShopCoupon : updateCoupon)(c.id, { status: 'ACTIVE' })} successText={null}>Tiếp tục</ActionButton>}
      </span>
    </div>
    <p className="font-body-md text-body-md" data-testid="coupon-public-text">{c.public_text}{c.grant_on ? ` · ${GRANT[c.grant_on]}` : ''}{c.user_id ? ' · riêng một người' : ''}</p>
    <p className="font-body-sm text-body-sm text-outline">{dayOf(c.starts_at)} → {lastDayLabel(c.ends_at)} · đã dùng {c.used_count}{c.total_limit ? '/' + c.total_limit : ''}, mỗi người {c.per_user_limit}{Number(c.min_order) > 0 ? ` · đơn từ ${vnd(c.min_order)}` : ''}</p>
  </li>;
}

function Report() {
  const q = useQuery(couponReportQuery());
  const r = q.data;
  return <QueryState pending={q.isPending} error={q.error}>{r && <div className="flex flex-col gap-6">
    <section aria-label="Theo tháng"><h2 className="font-headline-sm text-headline-sm mb-2">Hoa hồng và chi phí khuyến mãi theo tháng</h2>
      <p className="font-body-sm text-body-sm text-on-surface-variant mb-3">Tính trên các đơn đã thanh toán. Sàn thực nhận bằng hoa hồng trừ các khoản giảm tiền hàng và hỗ trợ vận chuyển do sàn tài trợ.</p>
      {!r.months.length ? <p className="font-body-md text-body-md text-on-surface-variant">Chưa có đơn nào.</p> : <div className="overflow-x-auto rounded-xl bg-surface-container-low"><table className="nx-table w-full min-w-[840px]"><thead><tr><th>Tháng</th><th>Số đơn</th><th>Tiền hàng</th><th>Hoa hồng</th><th>Mã tiền hàng của sàn</th><th>Vận chuyển do sàn chịu</th><th>Vận chuyển do cửa hàng chịu</th><th>Sàn thực nhận</th></tr></thead>
        <tbody>{r.months.map((m) => <tr key={m.month}><td>{m.month}</td><td className="tabular-nums">{m.orders}</td><td className="tabular-nums">{vnd(m.goods)}</td><td className="tabular-nums">{vnd(m.commission)}</td><td className="tabular-nums">{vnd(m.discount)}</td><td className="tabular-nums">{vnd(m.shipping_discount)}</td><td className="tabular-nums">{vnd(m.seller_shipping_discount ?? '0')}</td><td className={`tabular-nums font-semibold ${Number(m.net) < 0 ? 'text-error' : 'text-tertiary'}`}>{vnd(m.net)}</td></tr>)}</tbody></table></div>}</section>
    <section aria-label="Theo mã"><h2 className="font-headline-sm text-headline-sm mb-2">Chi phí theo từng mã</h2>
      {!r.coupons.length ? <p className="font-body-md text-body-md text-on-surface-variant">Chưa có mã nào được dùng.</p> : <ul className="flex flex-col gap-2">{r.coupons.map((c) => <li key={c.code} className="rounded-lg bg-surface-container-low p-3 flex flex-wrap gap-x-4 font-body-sm text-body-sm"><strong className="font-mono">{c.code}</strong><span>{c.title}</span><span className="tabular-nums">Đã dùng {c.redemptions}, trả lại {c.released}</span><span className="ml-auto tabular-nums">Chi phí {vnd(c.discount_total)}</span></li>)}</ul>}</section>
  </div>}</QueryState>;
}

function ShopReport() {
  const q = useQuery(shopCouponReportQuery());
  const rows = q.data ?? [];
  return <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText="Chưa có mã nào của cửa hàng được dùng.">
    <section aria-label="Chi phí mã của cửa hàng"><p className="font-body-sm text-body-sm text-on-surface-variant mb-3">Số tiền bạn đã giảm cho người mua theo từng mã (đơn bị hủy không tính).</p>
      <ul className="flex flex-col gap-2">{rows.map((c) => <li key={c.code} className="rounded-lg bg-surface-container-low p-3 flex flex-wrap gap-x-4 font-body-sm text-body-sm"><strong className="font-mono">{c.code}</strong><span>{c.title}</span><span className="tabular-nums">Đã dùng {c.redemptions}, trả lại {c.released}</span><span className="ml-auto tabular-nums">{c.kind === 'FREESHIP' ? 'Hỗ trợ vận chuyển' : 'Giảm tiền hàng'} {vnd(c.discount_total)}</span></li>)}</ul></section>
  </QueryState>;
}
