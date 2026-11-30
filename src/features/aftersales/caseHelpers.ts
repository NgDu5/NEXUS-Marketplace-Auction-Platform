import { useState } from 'react';
import type { CaseSummary } from './api';

export type CaseAudience = 'buyer' | 'seller' | 'staff';

/** What happens next, in one sentence for the person reading: who has to act and what they do. Null when the case is closed (the result is shown instead). */
export function nextStep(c: Pick<CaseSummary, 'case_type' | 'status' | 'return_status' | 'assigned'>, viewer: CaseAudience): string | null {
  if (c.status === 'RESOLVED') return null;
  if (c.status === 'AWAITING_RETURN') {
    if (c.return_status === 'REQUESTED') return viewer === 'buyer' ? 'Hãy gửi trả hàng cho người bán, rồi bấm "Tôi đã gửi trả hàng" kèm mã vận đơn.' : viewer === 'seller' ? 'Đang chờ người mua gửi trả hàng.' : 'Đang chờ người mua gửi trả hàng.';
    if (c.return_status === 'SHIPPED_BACK') return viewer === 'buyer' ? 'Hàng đang về với người bán. Chờ người bán xác nhận đã nhận.' : viewer === 'seller' ? 'Bấm "Đã nhận hàng trả" khi nhận được hàng.' : 'Chờ người bán xác nhận đã nhận hàng trả.';
    return viewer === 'staff' ? 'Hàng trả đã về: kiểm tra rồi quyết định hoàn tiền hoặc từ chối.' : 'Nhân viên đang kiểm tra hàng trả để quyết định hoàn tiền.';
  }
  const waiting = !c.assigned;
  switch (c.case_type) {
    case 'COMPLAINT':
      return viewer === 'buyer' ? (waiting ? 'Đang chờ nhân viên nhận hồ sơ. Người bán có thể phản hồi trong lúc chờ.' : 'Nhân viên đang xem xét cả hai phía và sẽ quyết định.')
        : viewer === 'seller' ? 'Hãy phản hồi kèm ảnh để nhân viên xử lý nhanh hơn.' : (waiting ? 'Chưa có người nhận: bấm "Nhận hồ sơ" để bắt đầu.' : 'Đọc hai phía, xem ảnh, rồi ghi chú và quyết định.');
    case 'CANCEL_REQUEST':
      return viewer === 'buyer' ? 'Đang chờ người bán đồng ý hủy, hoặc nhân viên quyết định.' : viewer === 'seller' ? 'Nếu chưa bàn giao cho vận chuyển, bạn có thể đồng ý hủy ngay; nếu không, nhân viên sẽ quyết định.'
        : (waiting ? 'Chưa có người nhận: bấm "Nhận hồ sơ" để bắt đầu.' : 'Đồng ý hoặc từ chối yêu cầu hủy.');
    case 'SELLER_OVERDUE':
      return viewer === 'seller' ? 'Hãy bàn giao đơn cho đơn vị vận chuyển ngay, nếu không nhân viên sẽ hủy đơn và hoàn tiền cho người mua.' : viewer === 'buyer' ? 'Người bán quá hạn bàn giao. Nhân viên đang xem xét hủy đơn hoặc gia hạn.' : (waiting ? 'Chưa có người nhận: bấm "Nhận hồ sơ" để bắt đầu.' : 'Chọn hủy đơn và hoàn tiền, hoặc gia hạn thời gian bàn giao.');
    default:
      return viewer === 'staff' ? (waiting ? 'Chưa có người nhận: bấm "Nhận hồ sơ" để bắt đầu.' : 'Xem hồ sơ rồi quyết định.') : 'Nhân viên đang xem xét hồ sơ này.';
  }
}


export const MAX_PHOTOS = 5;

/** The photos a person adds to a case before sending it: up to five, each uploaded first and shown as a thumbnail that can be taken off again. */
export function useEvidencePhotos(upload: (file: File) => Promise<{ url: string }>) {
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const pick = async (files: FileList | null) => {
    const list = Array.from(files ?? []).slice(0, MAX_PHOTOS - photos.length);
    if (!list.length) return;
    setUploading(true); setError(null);
    const added: string[] = [];
    try { for (const file of list) added.push((await upload(file)).url); } catch (err) { setError(err as Error); }
    finally { if (added.length) setPhotos((all) => [...all, ...added]); setUploading(false); }
  };
  return { photos, uploading, error, pick, remove: (src: string) => setPhotos((all) => all.filter((x) => x !== src)), reset: () => setPhotos([]) };
}

