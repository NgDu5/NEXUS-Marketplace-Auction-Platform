import { queryOptions } from '@tanstack/react-query';
import { api, command, privateImage, upload } from '../../shared/api/client';

export const dossierAngles = [
  ['front', 'Mặt trước'], ['back', 'Mặt sau'], ['left', 'Bên trái'],
  ['right', 'Bên phải'], ['base', 'Đáy hiện vật'], ['detail', 'Chi tiết hoặc vết hư hỏng'],
] as const;
export type DossierAngle = typeof dossierAngles[number][0];
export const dossierFields = [
  ['maker', 'Nghệ nhân hoặc xưởng', 100, false],
  ['period', 'Niên đại hoặc thời kỳ', 80, false],
  ['material', 'Chất liệu', 100, true],
  ['dimensions', 'Kích thước (kèm đơn vị)', 100, true],
  ['marks', 'Dấu hiệu nhận dạng', 300, false],
  ['conditionDescription', 'Tình trạng và dấu vết phục chế', 1200, true],
  ['provenance', 'Lịch sử nguồn gốc do người bán khai báo', 1200, false],
] as const;
export const cameraFields = [
  ['cameraModel', 'Model máy ảnh', 100, true],
  ['serialNumber', 'Số sê-ri', 100, false],
  ['bodyCondition', 'Tình trạng thân máy', 1200, true],
  ['lensCondition', 'Tình trạng ống kính', 1200, false],
] as const;

export const supportsDossier = (code?: string) => code === 'CERAMICS' || code === 'CAMERAS';
export type Declaration = Record<typeof dossierFields[number][0], string> & Partial<Record<typeof cameraFields[number][0], string>> & {
  revision: number;
  photos: Partial<Record<DossierAngle, string>>;
  evidenceIds: string[];
};
export type Dossier = Omit<Declaration, 'evidenceIds'> & {
  evidenceIds?: string[];
  evidenceCount?: number;
  checkedAt?: string | null;
  appraisal?: AppraisalResult;
};
export const appraisalOutcomes = {
  CONSISTENT: 'Thông tin phù hợp với tài liệu',
  DISCREPANCY: 'Có sai lệch trong hồ sơ',
  INCONCLUSIVE: 'Chưa đủ căn cứ kết luận',
} as const;
export const appraisalStatuses = {
  REQUESTED: 'Chờ tiếp nhận',
  IN_REVIEW: 'Đang xử lý',
  COMPLETED: 'Đã có kết quả',
} as const;
export type AppraisalStatus = keyof typeof appraisalStatuses;
export type AppraisalOutcome = keyof typeof appraisalOutcomes;
export type AppraisalResult = { outcome: AppraisalOutcome; note: string; completedAt: string };
export type AppraisalRequest = Partial<AppraisalResult> & {
  id: string;
  productId: string;
  productTitle: string;
  categoryCode: 'CERAMICS' | 'CAMERAS';
  revision: number;
  status: AppraisalStatus;
  requestedAt: string;
  claimedAt?: string;
  claimedBy?: string;
  dossier?: Dossier;
};
type OrderDossier = { productId: string; title: string; dossier: Dossier };

const sellerPath = (id: string) => '/seller/products/' + id + '/dossier';
const moderationPath = (id: string) => '/operations/moderation/products/' + id + '/dossier';
const appraisalsPath = '/operations/moderation/dossier-appraisals';
export const dossierKeys = { root: ['dossier'] as const, seller: (id: string) => ['dossier', 'seller', id] as const };
export const ownDossier = (id: string) => queryOptions({ queryKey: dossierKeys.seller(id), queryFn: () => api<Dossier | null>(sellerPath(id)) });
export const moderationDossier = (id: string, enabled: boolean) => queryOptions({ queryKey: ['dossier', 'moderation', id], queryFn: () => api<Dossier | null>(moderationPath(id)), enabled });
export const publicDossier = (area: 'products' | 'auctions', id: string) => queryOptions({
  queryKey: ['dossier', area, id], queryFn: () => api<Dossier | null>('/' + area + '/' + id + '/dossier'), retry: false,
});
export const orderDossiers = (id: string) => queryOptions({ queryKey: ['dossier', 'order', id], queryFn: () => api<OrderDossier[]>('/orders/' + id + '/dossiers'), retry: false });
export const saveDossier = (id: string, body: Declaration) => command<Dossier>(sellerPath(id), body, 'PUT');
export const markDossierChecked = (id: string, revision: number) => command<Dossier>(moderationPath(id) + '/check', { revision });
export const uploadDossierPhoto = (file: File) => upload<{ url: string }>('/seller/media', file);
export const uploadDossierEvidence = (id: string, file: File) => upload<{ id: string }>(sellerPath(id) + '/evidence', file);
export const loadDossierEvidence = (id: string, evidence: string) => privateImage('/dossier-evidence/' + id + '/' + evidence);
export const sellerAppraisals = (id: string) => queryOptions({
  queryKey: ['dossier', 'seller-appraisals', id],
  queryFn: () => api<AppraisalRequest[]>(sellerPath(id) + '/appraisals'),
});
export const requestAppraisal = (id: string, revision: number) =>
  command<AppraisalRequest>(sellerPath(id) + '/appraisals', { revision });
export const operationsAppraisals = (status: AppraisalStatus, offset: number) => queryOptions({
  queryKey: ['dossier', 'appraisals', status, offset],
  queryFn: () => api<AppraisalRequest[]>(appraisalsPath + '?status=' + status + '&limit=20&offset=' + offset),
});
export const claimAppraisal = (id: string) => command<AppraisalRequest>(appraisalsPath + '/' + id + '/claim');
export const completeAppraisal = (id: string, outcome: AppraisalOutcome, note: string) =>
  command<AppraisalRequest>(appraisalsPath + '/' + id + '/complete', { outcome, note });
