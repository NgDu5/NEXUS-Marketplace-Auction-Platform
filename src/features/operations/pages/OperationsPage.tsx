import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { exceptionsQuery } from '../api';
import { ExceptionItem } from '../components/ExceptionItem';
import { ExceptionLanes } from '../components/ExceptionLanes';
import { countKind, groupExceptions, kindOf, type ExceptionKind } from '../model';
import { QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader, Stat } from '../../../shared/ui/OpsHeader';

export function OperationsPage() {
  const cases = useQuery(exceptionsQuery());
  const [kind, setKind] = useState<ExceptionKind>('all');
  const grouped = useMemo(() => groupExceptions(cases.data ?? []), [cases.data]);
  const count = (k: ExceptionKind) => countKind(grouped, k);
  const list = grouped.filter((e) => kind === 'all' || kindOf(e).includes(kind));
  return <>
    <OpsHeader title="Hàng đợi ngoại lệ thanh toán & vận chuyển" stats={<><Stat label="Hồ sơ mở" value={grouped.length} sub="Đơn có ngoại lệ" /><Stat label="Cần đối soát" value={count('review')} sub="Chặn bàn giao" tone="text-error" /><Stat label="Chưa rõ" value={count('payment') + count('label')} sub="Thanh toán / vận đơn" /></>} />
    <ExceptionLanes kind={kind} setKind={setKind} count={count} />
    <QueryState pending={cases.isPending} error={cases.error} empty={!list.length} emptyText="Không có ngoại lệ trong làn này.">
      <ul className="flex flex-col gap-4">{list.map((e) => <ExceptionItem key={e.id} e={e} />)}</ul>
    </QueryState>
  </>;
}
