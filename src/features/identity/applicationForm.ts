import { useState } from 'react';
import type { ApplicantType, ApplicationDocument, SellerApplicationBody } from './sellerApplications';

export const useApplicantType = () => useState<ApplicantType>('INDIVIDUAL');

/** What is still missing from the photos, or null. The server applies the same rule. */
export function photoProblem(documents: ApplicationDocument[], type: ApplicantType): string | null {
  if (!documents.length) return 'Gửi kèm ít nhất một ảnh giấy tờ hoặc ảnh cửa hàng để được duyệt.';
  if (type !== 'INDIVIDUAL' && !documents.some((d) => d.kind === 'PAPER')) return 'Hộ kinh doanh/doanh nghiệp cần ảnh giấy đăng ký kinh doanh.';
  return null;
}

export function readApplication(form: HTMLFormElement, type: ApplicantType, documents: ApplicationDocument[]): SellerApplicationBody {
  const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
  return {
    applicantType: type, shopName: f.shopName, legalName: f.legalName, taxCode: f.taxCode, identityNumber: f.identityNumber,
    payoutBank: f.payoutBank, payoutAccountName: f.payoutAccountName, payoutAccountNumber: f.payoutAccountNumber, documents,
  };
}
