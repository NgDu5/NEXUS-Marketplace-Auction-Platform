import { useState } from 'react';
import type { ApplicantType, SellerApplicationBody } from './sellerApplications';

export const useApplicantType = () => useState<ApplicantType>('INDIVIDUAL');

export function readApplication(form: HTMLFormElement, type: ApplicantType): SellerApplicationBody {
  const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
  return {
    applicantType: type, shopName: f.shopName, legalName: f.legalName, taxCode: f.taxCode, identityNumber: f.identityNumber, contactName: f.contactName, contactPhone: f.contactPhone,
    pickupAddress: f.pickupAddress, payoutBank: f.payoutBank, payoutAccountName: f.payoutAccountName, payoutAccountNumber: f.payoutAccountNumber, note: f.note,
  };
}
