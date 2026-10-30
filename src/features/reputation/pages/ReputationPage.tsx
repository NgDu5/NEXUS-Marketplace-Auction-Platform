import { useQuery } from '@tanstack/react-query';
import { reputationQuery } from '../api';
import { EntryList, SuspensionHistory } from '../components/EntryList';
import { ScoreCard } from '../components/ScoreCard';
import { SuspensionNotice } from '../components/SuspensionNotice';
import { activeSuspension, RULE_TEXT } from '../model';
import { Notice, QueryState } from '../../../shared/ui/Feedback';

export function ReputationPage() {
  const q = useQuery(reputationQuery());
  const r = q.data;
  const block = activeSuspension(r);
  return <div className="flex flex-col gap-6">
    <header className="flex flex-col gap-1"><h1 className="font-headline-lg text-headline-lg md:font-headline-xl md:text-headline-xl text-on-surface">Uy tín của tôi</h1>
      <p className="font-body-md text-body-md text-on-surface-variant">{RULE_TEXT}</p></header>
    <QueryState pending={q.isPending} error={q.error}>{r && <>
      {block && <SuspensionNotice s={block} serverTime={r.server_time} />}
      <ScoreCard r={r} />
      {!block && r.entries.length > 0 && <Notice tone="info">Đơn còn chờ đối soát thanh toán (đang xử lý/không rõ kết quả) không bao giờ bị tính là vi phạm.</Notice>}
      <EntryList r={r} />
      <SuspensionHistory r={r} />
    </>}</QueryState>
  </div>;
}
