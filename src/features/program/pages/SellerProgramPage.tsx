import { useQuery } from '@tanstack/react-query';
import { buyPackage, myHoldsQuery, programEffects, programQuery } from '../api';
import type { HoldRow, Limits, Offer, Progress } from '../types';
import { time, vnd } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

const KIND: Record<string, string> = { VIOLATION: 'Giữ vì vi phạm', HIGH_VALUE_REVIEW: 'Đơn giá trị lớn chờ kiểm tra', DAILY_LIMIT_REVIEW: 'Vượt doanh số ngày chờ kiểm tra' };
const VERIFICATION: Record<string, string> = { NONE: 'Chưa được xác minh', PENDING: 'Chưa được xác minh', VERIFIED: 'Đã xác minh', REJECTED: 'Chưa được xác minh' };

export function SellerProgramPage() {
  const q = useQuery(programQuery());
  const holds = useQuery(myHoldsQuery());
  const o = q.data;
  return <>
    <SellerHeader crumb="Chương trình người bán" title="Cấp tin cậy & gói người bán" lead="Cấp tin cậy do hệ thống chấm theo xác minh và lịch sử bán hàng (không mua được) và quyết định hạn mức. Gói VIP/Pro tăng số lot mỗi phiên và số lần tự đăng lại; hoa hồng đấu giá vẫn là 8% cho mọi gói." />
    <QueryState pending={q.isPending} error={q.error}>{o && <div className="flex flex-col gap-6">
      <LevelCard limits={o.limits} progress={o.progress} />
      <LimitsCard limits={o.limits} />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        <section className="rounded-xl bg-surface-container-low p-6" data-testid="verification"><h2 className="font-headline-sm text-headline-sm mb-2">Xác minh người bán</h2>
          <p className="font-body-md text-body-md mb-3">Trạng thái: <Badge value={o.limits.verification_status} label={VERIFICATION[o.limits.verification_status]} /></p>
          <p className="font-body-sm text-body-sm text-on-surface-variant">{o.limits.verification_status === 'VERIFIED'
            ? 'Hồ sơ đăng ký bán hàng của bạn đã được nhân viên duyệt, nên tài khoản đã được xác minh. Bạn không cần gửi thêm yêu cầu nào.'
            : 'Hồ sơ của bạn hiện không ở trạng thái xác minh nên chưa rút tiền được. Vui lòng liên hệ nhân viên hỗ trợ để được xem lại.'}</p>
        </section>
        <Offers offers={o.offers} limits={o.limits} />
      </div>
      <Holds rows={holds.data ?? []} />
    </div>}</QueryState>
  </>;
}

function LevelCard({ limits, progress }: { limits: Limits; progress: Progress }) {
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-3" data-testid="level-card">
    <div className="flex flex-wrap items-center gap-3"><span className="font-headline-md text-headline-md text-primary">Cấp {limits.level}</span><span className="font-headline-sm text-headline-sm">{limits.level_name}</span>{progress.level_override !== null && <Badge value="OVERRIDE" label="Nhân viên đặt cấp" />}</div>
    <p className="font-body-sm text-body-sm text-on-surface-variant">{progress.completed_orders} đơn hoàn tất · {progress.complaints} khiếu nại · {Math.round(progress.complaint_rate * 1000) / 10}% khiếu nại · {progress.days_since_first_sale} ngày kể từ đơn đầu</p>
    {progress.next_level !== null && <div className="rounded-lg bg-surface-container p-4"><p className="font-label-md text-label-md mb-1">Để lên cấp {progress.next_level}:</p><ul className="list-disc pl-5 font-body-sm text-body-sm text-on-surface-variant" data-testid="next-needs">{progress.next_level_needs.map((n) => <li key={n}>{n}</li>)}{!progress.next_level_needs.length && <li>Đã đủ điều kiện, cấp sẽ cập nhật khi có đơn hoàn tất tiếp theo.</li>}</ul></div>}
  </section>;
}

function LimitsCard({ limits }: { limits: Limits }) {
  const row = (label: string, value: string) => <div className="flex justify-between gap-4 py-2 border-b border-outline-variant/20 last:border-0"><dt className="text-on-surface-variant">{label}</dt><dd className="tabular-nums text-right">{value}</dd></div>;
  return <section className="rounded-xl bg-surface-container-low p-6" data-testid="limits"><h2 className="font-headline-sm text-headline-sm mb-3">Hạn mức hiện tại</h2>
    <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-10 font-body-md text-body-md">
      {row('Giá trị tối đa mỗi lot', vnd(limits.lot_cap))}{row('Doanh số tối đa mỗi ngày (vượt thì nhân viên kiểm tra)', vnd(limits.day_cap))}
      {row('Rút tối đa mỗi ngày', vnd(limits.withdraw_day_cap))}{row('Giữ tiền thêm sau khi đơn hoàn tất', limits.extra_hold_days + ' ngày')}
      {row('Số lot mỗi phiên chung', String(limits.slots) + ' (cấp cho phép ' + limits.level_slot_cap + ')')}{row('Hoa hồng đấu giá', limits.auction_fee_bps / 100 + '% (tối thiểu ' + vnd(limits.auction_min_fee) + ')')}
      {row('Tự đăng lại tối đa', limits.max_auto_relist + ' lần')}{row('Gói đang dùng', limits.package_code === 'NONE' ? 'Thường' : limits.package_code + (limits.package_expires_at ? ' đến ' + time(limits.package_expires_at) : ''))}
    </dl></section>;
}

function Offers({ offers, limits }: { offers: Offer[]; limits: Limits }) {
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" data-testid="offers"><h2 className="font-headline-sm text-headline-sm">Gói người bán</h2>
    <p className="font-body-sm text-body-sm text-on-surface-variant">Trả từ số dư khả dụng. Gói nâng số lot và số lần tự đăng lại, không giảm hoa hồng và không nâng hạn mức giá trị hay hạn mức rút (thuộc cấp tin cậy). Số lot thực tế là số nhỏ hơn giữa gói và cấp.</p>
    {offers.map((f) => <div key={f.code} className="rounded-lg bg-surface-container p-4 flex flex-col gap-2" data-testid={'offer-' + f.code}>
      <div className="flex flex-wrap items-center justify-between gap-2"><strong className="font-headline-sm text-headline-sm">{f.name}</strong><span className="tabular-nums text-primary">{vnd(f.price)} / {f.days} ngày</span></div>
      <p className="font-body-sm text-body-sm text-on-surface-variant">{f.slots} lot mỗi phiên · tự đăng lại tối đa {f.max_auto_relist} lần</p>
      {f.purchasable ? <ActionButton icon="workspace_premium" refresh={programEffects} successText="Đã mua gói." confirm={'Mua gói ' + f.name + ' với ' + vnd(f.price) + ' từ số dư khả dụng?'} work={() => buyPackage(f.code)}>{limits.package_code === f.code ? 'Gia hạn' : 'Mua'} gói {f.name}</ActionButton>
        : <Notice tone="info">{f.reason}</Notice>}
    </div>)}
    <Link to="seller/funds" className="text-primary hover:underline font-label-md text-label-md">Xem số dư khả dụng</Link>
  </section>;
}

function Holds({ rows }: { rows: HoldRow[] }) {
  if (!rows.length) return null;
  return <section className="rounded-xl bg-surface-container-low p-6" data-testid="my-holds"><h2 className="font-headline-sm text-headline-sm mb-3">Đơn đang bị giữ hoặc chờ kiểm tra</h2>
    <ul className="flex flex-col gap-3">{rows.map((h) => <li key={h.id} className="rounded-lg bg-surface-container p-4 flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2"><Link to={'seller/orders/' + h.order_id} className="text-primary hover:underline font-label-lg text-label-lg">{h.order_number}</Link><Badge value={h.released_at ? 'RELEASED' : 'HELD'} label={h.released_at ? 'Đã gỡ' : KIND[h.kind]} /><span className="tabular-nums text-on-surface-variant">{vnd(h.goods_amount)}</span></div>
      <p className="font-body-sm text-body-sm text-on-surface-variant">{h.reason}{h.release_note ? ' · Ghi chú khi gỡ: ' + h.release_note : ''}</p>
      <p className="font-label-sm text-label-sm text-outline">Từ {time(h.placed_at)} · ảnh đóng gói {h.packing_photos} · ảnh mở hộp {h.unboxing_photos}</p>
    </li>)}</ul></section>;
}
