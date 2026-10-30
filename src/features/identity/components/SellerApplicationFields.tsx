import { APPLICANT_TYPE, type ApplicantType } from '../sellerApplications';

export function SellerApplicationFields({ defaultName = '', defaultPhone = '', type, setType }: { defaultName?: string; defaultPhone?: string; type: ApplicantType; setType: (t: ApplicantType) => void }) {
  const business = type !== 'INDIVIDUAL';
  return <>
    <label className="nx-label">Loại người bán *<select className="nx-input h-11" value={type} onChange={(e) => setType(e.target.value as ApplicantType)}>{(Object.keys(APPLICANT_TYPE) as ApplicantType[]).map((t) => <option key={t} value={t}>{APPLICANT_TYPE[t]}</option>)}</select></label>
    <label className="nx-label">Tên shop *<input className="nx-input h-11" name="shopName" required minLength={2} maxLength={100} /></label>
    {business ? <>
      <label className="nx-label">Tên pháp lý *<input className="nx-input h-11" name="legalName" required maxLength={200} /></label>
      <label className="nx-label">Mã số thuế * (10 số)<input className="nx-input h-11" name="taxCode" required pattern="[0-9]{10}(-[0-9]{3})?" inputMode="numeric" /></label>
    </> : <label className="nx-label sm:col-span-2">Số CCCD/CMND * (9 hoặc 12 số)<input className="nx-input h-11" name="identityNumber" required pattern="([0-9]{9}|[0-9]{12})" inputMode="numeric" /></label>}
    <label className="nx-label">Người liên hệ *<input className="nx-input h-11" name="contactName" required minLength={2} maxLength={100} defaultValue={defaultName} /></label>
    <label className="nx-label">Điện thoại liên hệ *<input className="nx-input h-11" name="contactPhone" required pattern="0[0-9]{9}" inputMode="tel" defaultValue={defaultPhone} /></label>
    <label className="nx-label sm:col-span-2">Địa chỉ lấy hàng *<input className="nx-input h-11" name="pickupAddress" required minLength={10} maxLength={300} placeholder="Số nhà, đường, phường/xã, tỉnh/thành" /></label>
    <label className="nx-label">Ngân hàng nhận tiền *<input className="nx-input h-11" name="payoutBank" required minLength={2} maxLength={100} /></label>
    <label className="nx-label">Chủ tài khoản *<input className="nx-input h-11" name="payoutAccountName" required minLength={2} maxLength={100} /></label>
    <label className="nx-label sm:col-span-2">Số tài khoản (6–20 số) *<input className="nx-input h-11" name="payoutAccountNumber" required pattern="[0-9]{6,20}" inputMode="numeric" autoComplete="off" /></label>
    <label className="nx-label sm:col-span-2">Ghi chú<textarea className="nx-input" name="note" rows={3} maxLength={1000} /></label>
  </>;
}
