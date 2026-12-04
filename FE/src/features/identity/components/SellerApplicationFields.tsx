import { APPLICANT_TYPE, type ApplicantType, type ApplicationDocument } from '../sellerApplications';
import { ApplicationPhotos } from './ApplicationPhotos';

/** Only what a reviewer needs to approve a shop. Its address and phone are entered after approval, in "Địa điểm lấy hàng". */
export function SellerApplicationFields({ type, setType, documents, setDocuments }: {
  type: ApplicantType; setType: (t: ApplicantType) => void; documents: ApplicationDocument[]; setDocuments: (next: ApplicationDocument[]) => void;
}) {
  const business = type !== 'INDIVIDUAL';
  return <>
    <label className="nx-label">Loại người bán *<select className="nx-input h-11" value={type} onChange={(e) => setType(e.target.value as ApplicantType)}>{(Object.keys(APPLICANT_TYPE) as ApplicantType[]).map((t) => <option key={t} value={t}>{APPLICANT_TYPE[t]}</option>)}</select></label>
    <label className="nx-label">Tên shop *<input className="nx-input h-11" name="shopName" required minLength={2} maxLength={100} /></label>
    {business ? <>
      <label className="nx-label">Tên pháp lý *<input className="nx-input h-11" name="legalName" required maxLength={200} /></label>
      <label className="nx-label">Mã số thuế * (10 số)<input className="nx-input h-11" name="taxCode" required pattern="[0-9]{10}(-[0-9]{3})?" inputMode="numeric" /></label>
    </> : <label className="nx-label sm:col-span-2">Số CCCD/CMND * (9 hoặc 12 số)<input className="nx-input h-11" name="identityNumber" required pattern="([0-9]{9}|[0-9]{12})" inputMode="numeric" /></label>}
    <ApplicationPhotos value={documents} onChange={setDocuments} business={business} />
    <label className="nx-label">Ngân hàng nhận tiền *<input className="nx-input h-11" name="payoutBank" required minLength={2} maxLength={100} /></label>
    <label className="nx-label">Chủ tài khoản *<input className="nx-input h-11" name="payoutAccountName" required minLength={2} maxLength={100} /></label>
    <label className="nx-label sm:col-span-2">Số tài khoản (6–20 số) *<input className="nx-input h-11" name="payoutAccountNumber" required pattern="[0-9]{6,20}" inputMode="numeric" autoComplete="off" /></label>
    <p className="sm:col-span-2 font-body-sm text-body-sm text-on-surface-variant">Địa chỉ và số điện thoại cửa hàng nhập sau khi hồ sơ được duyệt; cần có hai thông tin này mới đăng bán được.</p>
  </>;
}
