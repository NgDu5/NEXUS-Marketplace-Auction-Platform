import { useQuery } from '@tanstack/react-query';
import { appraisalOutcomes, appraisalStatuses, dossierKeys, requestAppraisal, sellerAppraisals } from '../dossier';
import { time } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { QueryState } from '../../../shared/ui/Feedback';

export function SellerAppraisalPanel({ id, revision, published }: { id: string; revision: number; published: boolean }) {
  const query = useQuery(sellerAppraisals(id));
  const requests = query.data ?? [];
  const requested = requests.some(item => item.revision === revision);
  return <section className="mt-6 border-t border-outline-variant pt-5 flex flex-col gap-3" aria-label="Giám định nội bộ">
    <h3 className="font-label-lg text-label-lg">Yêu cầu giám định nội bộ</h3>
    <p className="text-body-sm text-on-surface-variant">Nhân viên kiểm tra bản hồ sơ đã công bố cùng giấy tờ kèm theo. Khi xử lý xong, kết luận hiển thị trên đúng phiên bản hồ sơ đã kiểm tra.</p>
    <QueryState pending={query.isPending} error={query.error}>
      {!published && !requested && <p className="text-body-sm">Sản phẩm cần được duyệt và công khai để gửi yêu cầu cho bản {revision}.</p>}
      {published && !requested && <ActionButton icon="assignment" refresh={[dossierKeys.root]} work={() => requestAppraisal(id, revision)}
        successText={null}>Gửi yêu cầu cho bản {revision}</ActionButton>}
      {requests.length > 0 && <ul className="grid gap-2">{requests.map(item => <li key={item.id} className="rounded-lg bg-surface-container p-3">
        <p className="font-label-md text-label-md">Bản {item.revision} · {appraisalStatuses[item.status]}</p>
        <p className="text-body-sm text-on-surface-variant">Gửi {time(item.requestedAt)}</p>
        {item.outcome && <p className="text-body-sm mt-2">{appraisalOutcomes[item.outcome]}</p>}
        {item.note && <p className="text-body-sm whitespace-pre-wrap [overflow-wrap:anywhere]">{item.note}</p>}
      </li>)}</ul>}
    </QueryState>
  </section>;
}
