import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auditQuery } from '../api';
import { AuditChangePanel } from '../components/AuditChangePanel';
import { AuditFilters, type ActorFilter, type RangeFilter } from '../components/AuditFilters';
import { AuditTimeline } from '../components/AuditTimeline';
import { filterAudit } from '../model';
import { labels } from '../../../shared/lib/labels';
import { QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader, Stat } from '../../../shared/ui/OpsHeader';

export function AuditPage() {
  const audit = useQuery(auditQuery({ refetchInterval: 8000 }));
  const [q, setQ] = useState('');
  const [actor, setActor] = useState<ActorFilter>('ALL');
  const [range, setRange] = useState<RangeFilter>('ALL');
  const [pick, setPick] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const all = audit.data ?? [];
  const list = filterAudit(all, { q, actor, range, now });
  const selected = list.find((a) => a.id === pick) ?? list[0];
  const active = [q && `Từ khóa: ${q}`, actor !== 'ALL' && `Tác nhân: ${labels[actor] ?? actor}`, range !== 'ALL' && `Khoảng: ${range === '1h' ? '1 giờ' : '24 giờ'} gần nhất`].filter(Boolean) as string[];
  const withReason = all.filter((a) => a.details.trim()).length;
  const copy = async () => { try { await navigator.clipboard.writeText(selected.id); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard may be blocked; nothing else to do */ } };
  const onRange = (r: RangeFilter) => { setNow(Date.now()); setRange(r); };
  return <>
    <OpsHeader cols={4} title="Nhật ký kiểm toán bất biến" stats={<><Stat label="Bản ghi" value={all.length} sub="Gần nhất" /><Stat label="Có mô tả" value={withReason} sub="Lý do / chi tiết" /><Stat label="Hệ thống" value={all.filter((a) => a.actor_kind === 'SYSTEM').length} sub="Worker/carrier" /><Stat label="Người dùng" value={all.filter((a) => a.actor_kind === 'USER').length} sub="Thao tác có tác nhân" /></>} />
    <AuditFilters q={q} setQ={setQ} actor={actor} setActor={setActor} range={range} onRange={onRange} active={active} />
    <QueryState pending={audit.isPending} error={audit.error} empty={!list.length}>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <AuditTimeline list={list} total={all.length} selected={selected} onPick={setPick} />
        <aside className="xl:col-span-5 flex flex-col gap-6">
          <AuditChangePanel selected={selected} copied={copied} onCopy={() => void copy()} />
        </aside>
      </div>
    </QueryState>
  </>;
}
