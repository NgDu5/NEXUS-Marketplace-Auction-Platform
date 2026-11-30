import type { ReactNode } from 'react';
import { ErrorMessage } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { PhotoInput } from '../../../shared/ui/PhotoInput';
import type { CaseSummary } from '../api';
import { MAX_PHOTOS, nextStep, type CaseAudience, type useEvidencePhotos } from '../caseHelpers';

/** A titled block of a case: what it is about is the first thing read, so a long case reads as a few short parts instead of one long wall of text. */
export function CaseSection({ title, icon, children, tone = 'plain' }: { title: string; icon: string; children: ReactNode; tone?: 'plain' | 'action' }) {
  return <section aria-label={title} className={`rounded-xl p-4 flex flex-col gap-3 ${tone === 'action' ? 'bg-primary/10 ring-1 ring-primary/30' : 'bg-surface-container-low'}`}>
    <h4 className="font-label-lg text-label-lg flex items-center gap-2"><Icon name={icon} className="text-[18px] text-primary" />{title}</h4>
    {children}
  </section>;
}

/** Facts as a grid of small label above value, in the place of a long sentence with separators. */
export function Facts({ items }: { items: readonly (readonly [string, ReactNode])[] }) {
  return <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3 font-body-sm text-body-sm">
    {items.filter(([, value]) => value !== null && value !== undefined && value !== '').map(([label, value]) => <div key={label} className="min-w-0"><dt className="font-label-sm text-label-sm text-outline">{label}</dt><dd className="[overflow-wrap:anywhere]">{value}</dd></div>)}
  </dl>;
}

export const NextStep = ({ c, viewer }: { c: Pick<CaseSummary, 'case_type' | 'status' | 'return_status' | 'assigned'>; viewer: CaseAudience }) => {
  const text = nextStep(c, viewer);
  return text ? <p className="flex items-start gap-2 rounded-lg bg-primary/10 px-3 py-2 font-body-sm text-body-sm" data-testid="case-next-step"><Icon name="arrow_forward" className="text-[18px] text-primary shrink-0 mt-px" /><span><b>Bước tiếp theo:</b> {text}</span></p> : null;
};

export function EvidenceField({ evidence, label, testId, size = 'size-20' }: { evidence: ReturnType<typeof useEvidencePhotos>; label: string; testId: string; size?: string }) {
  const { photos, uploading, error, pick, remove } = evidence;
  return <div className="flex flex-col gap-2">
    {photos.length > 0 && <ul className="flex flex-wrap gap-2" aria-label="Ảnh bằng chứng đã tải lên">{photos.map((src, i) => <li key={src} className="relative">
      <img src={src} alt={`Ảnh bằng chứng ${i + 1}`} className={`${size} rounded-lg object-cover bg-surface-container-high`} />
      <button type="button" aria-label={`Bỏ ảnh bằng chứng ${i + 1}`} onClick={() => remove(src)} className="absolute -right-1.5 -top-1.5 size-6 rounded-full bg-surface-dim text-on-surface inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-primary"><Icon name="close" className="text-[14px]" /></button>
    </li>)}</ul>}
    {photos.length < MAX_PHOTOS && <label className="nx-label">{label} ({photos.length}/{MAX_PHOTOS}, không bắt buộc)<PhotoInput multiple accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(e) => { void pick(e.target.files); e.target.value = ''; }} data-testid={testId} /></label>}
    {uploading && <p className="font-body-sm text-body-sm text-outline" role="status">Đang tải ảnh…</p>}
    <ErrorMessage error={error} />
  </div>;
}
