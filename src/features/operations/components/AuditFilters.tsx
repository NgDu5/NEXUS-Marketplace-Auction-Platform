import { useState } from 'react';
import { AUDIT_AREAS } from '../../../shared/lib/labels';
import { defaultAuditFilters, type AuditFiltersValue } from '../model';

export function AuditFilters({ applied, onApply }: { applied: AuditFiltersValue; onApply: (value: AuditFiltersValue) => void }) {
  const [draft, setDraft] = useState(applied);
  const active = draft.q !== '' || draft.area !== '' || draft.actor !== 'ALL' || draft.range !== 'ALL'
    || applied.q !== '' || applied.area !== '' || applied.actor !== 'ALL' || applied.range !== 'ALL';
  function update<K extends keyof AuditFiltersValue>(key: K, value: AuditFiltersValue[K]) {
    setDraft((filters) => ({ ...filters, [key]: value }));
  }

  return <form aria-label="Bộ lọc nhật ký" className="rounded-xl bg-surface-container-low p-4 mb-4 space-y-4"
    onSubmit={(event) => { event.preventDefault(); onApply({ ...draft, q: draft.q.trim() }); }}>
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
      <label className="nx-label xl:col-span-2">Tìm trong nhật ký
        <input type="search" value={draft.q} maxLength={200} onChange={(e) => update('q', e.target.value)}
          placeholder="Hành động, lý do hoặc mã" className="nx-input min-h-11" />
      </label>
      <label className="nx-label">Nhóm nghiệp vụ
        <select value={draft.area} onChange={(e) => update('area', e.target.value)} className="nx-input min-h-11">
          <option value="">Tất cả nhóm</option>
          {AUDIT_AREAS.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          <option value="other">Khác</option>
        </select>
      </label>
      <label className="nx-label">Thời gian
        <select value={draft.range} onChange={(e) => update('range', e.target.value as AuditFiltersValue['range'])} className="nx-input min-h-11">
          <option value="ALL">Mọi lúc</option><option value="1h">1 giờ gần nhất</option><option value="24h">24 giờ gần nhất</option>
        </select>
      </label>
      <label className="nx-label">Tác nhân
        <select value={draft.actor} onChange={(e) => update('actor', e.target.value as AuditFiltersValue['actor'])} className="nx-input min-h-11">
          <option value="ALL">Tất cả tác nhân</option><option value="USER">Người dùng</option><option value="SYSTEM">Hệ thống</option>
        </select>
      </label>
    </div>
    <div className="flex flex-wrap justify-end gap-2">
      <button type="button" className="nx-btn-secondary min-h-11" disabled={!active}
        onClick={() => { setDraft(defaultAuditFilters); onApply(defaultAuditFilters); }}>Xóa bộ lọc</button>
      <button type="submit" className="nx-btn min-h-11">Lọc nhật ký</button>
    </div>
  </form>;
}
