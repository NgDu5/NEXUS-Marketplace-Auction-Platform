export type ApplicantType = 'INDIVIDUAL' | 'HOUSEHOLD' | 'BUSINESS';
export interface ApplicationView {
  id: string; status: 'SUBMITTED' | 'APPROVED' | 'REJECTED'; applicant_type: ApplicantType; shop_name: string;
  contact_name: string; contact_phone: string; pickup_address: string; submitted_at: string;
  decision_reason: string | null; identity_number_masked: string | null; payout_account_masked: string | null;
}
export function applicationBody(form: FormData, applicantType: ApplicantType) {
  const text = (key: string) => String(form.get(key) ?? '');
  return { applicantType, shopName: text('shopName'), legalName: text('legalName'), taxCode: text('taxCode'),
    identityNumber: text('identityNumber'), contactName: text('contactName'), contactPhone: text('contactPhone'),
    pickupAddress: text('pickupAddress'), payoutBank: text('payoutBank'), payoutAccountName: text('payoutAccountName'),
    payoutAccountNumber: text('payoutAccountNumber'), note: text('note') };
}
export function registrationBody(form: FormData, seller: boolean, applicantType: ApplicantType) {
  const body = { email: String(form.get('email') ?? ''), password: String(form.get('password') ?? ''),
    fullName: String(form.get('fullName') ?? ''), phone: String(form.get('phone') ?? ''), accountType: seller ? 'SELLER' : 'BUYER' };
  return seller ? { ...body, application: applicationBody(form, applicantType) } : body;
}
