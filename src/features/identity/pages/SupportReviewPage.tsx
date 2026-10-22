import { useSellerReview } from '../hooks/useSellerReview';

export function SupportReviewPage() {
  const { rows, error, busy, reasons, setReason, decide, reload } = useSellerReview();
  return <section><h1>Duyệt hồ sơ Seller</h1><p>Danh sách tối đa 200 hồ sơ, ưu tiên hồ sơ chờ duyệt.</p>
    <button onClick={reload}>Tải lại</button>{error && <p role="alert">{error}</p>}
    {rows.length === 0 && <p>Chưa có hồ sơ.</p>}
    {rows.map(row => <article key={row.application.id}><h2>{row.application.shop_name}</h2>
      <p>{row.applicant_name} · {row.applicant_email}</p><p>Trạng thái: {row.application.status}</p>
      <p>Địa chỉ lấy hàng: {row.application.pickup_address}</p><p>CCCD/CMND: {row.application.identity_number_masked}</p>
      <p>Tài khoản nhận tiền: {row.application.payout_account_masked}</p>
      {row.application.status === 'SUBMITTED' ? <>
        <button disabled={busy} onClick={() => decide(row.application.id, true)}>Duyệt hồ sơ {row.application.shop_name}</button>
        <label>Lý do từ chối<textarea minLength={5} value={reasons[row.application.id] ?? ''}
          onChange={e => setReason(row.application.id, e.target.value)} /></label>
        <button disabled={busy || (reasons[row.application.id]?.trim().length ?? 0) < 5}
          onClick={() => decide(row.application.id, false)}>Từ chối hồ sơ {row.application.shop_name}</button>
      </> : <p>{row.application.decision_reason ?? 'Đã xử lý'}</p>}
    </article>)}
  </section>;
}
