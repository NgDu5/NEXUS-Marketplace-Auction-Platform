import type { ApplicantType } from './application';
export function ApplicationFields({ type, onType }: { type: ApplicantType; onType: (type: ApplicantType) => void }) {
  return <>
    <label>Loại hồ sơ<select value={type} onChange={e => onType(e.target.value as ApplicantType)}>
      <option value="INDIVIDUAL">Cá nhân</option><option value="HOUSEHOLD">Hộ kinh doanh</option><option value="BUSINESS">Doanh nghiệp</option>
    </select></label>
    <label>Tên shop<input name="shopName" required minLength={2} maxLength={100} /></label>
    {type === 'INDIVIDUAL'
      ? <label>CCCD/CMND<input name="identityNumber" required pattern="([0-9]{9}|[0-9]{12})" inputMode="numeric" /></label>
      : <><label>Tên pháp lý<input name="legalName" required maxLength={200} /></label>
        <label>Mã số thuế<input name="taxCode" required pattern="[0-9]{10}(-[0-9]{3})?" /></label></>}
    <label>Người liên hệ<input name="contactName" required minLength={2} maxLength={100} /></label>
    <label>Số điện thoại liên hệ<input name="contactPhone" required pattern="0[0-9]{9}" autoComplete="tel" /></label>
    <label>Địa chỉ lấy hàng<input name="pickupAddress" required minLength={10} maxLength={300} /></label>
    <p>Thông tin nhận tiền bên dưới phục vụ hồ sơ demo; chưa triển khai chi trả.</p>
    <label>Ngân hàng<input name="payoutBank" required minLength={2} maxLength={100} /></label>
    <label>Chủ tài khoản<input name="payoutAccountName" required minLength={2} maxLength={100} /></label>
    <label>Số tài khoản<input name="payoutAccountNumber" required pattern="[0-9]{6,20}" autoComplete="off" /></label>
    <label>Ghi chú<textarea name="note" maxLength={1000} /></label>
  </>;
}
