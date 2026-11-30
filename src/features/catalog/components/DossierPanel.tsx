import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { appraisalOutcomes, cameraFields, dossierAngles, dossierFields, dossierKeys, loadDossierEvidence, markDossierChecked, moderationDossier, orderDossiers, publicDossier, type Dossier } from '../dossier';
import { ActionButton } from '../../../shared/ui/Actions';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { ProductImage } from '../../../shared/ui/ProductImage';
import { time } from '../../../shared/lib/format';

export function DossierEvidence({ productId, ids }: { productId: string; ids: string[] }) {
  if (!ids.length) return null;
  return <div className="flex flex-col gap-2">
    <p className="text-body-sm text-on-surface-variant">Ảnh giấy tờ riêng tư</p>
    <ul className="flex flex-wrap gap-3">{ids.map((id, index) => <EvidenceImage key={id} productId={productId} id={id} index={index + 1} />)}</ul>
  </div>;
}

function EvidenceImage({ productId, id, index }: { productId: string; id: string; index: number }) {
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(false);
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (!open) return;
    let disposed = false;
    const reader = new FileReader();
    reader.onload = () => { if (!disposed && typeof reader.result === 'string') setImage(reader.result); };
    reader.onerror = () => { if (!disposed) setError('Không thể hiển thị ảnh tài liệu.'); };
    loadDossierEvidence(productId, id).then((blob) => {
      if (!disposed) reader.readAsDataURL(blob);
    }).catch((e: Error) => { if (!disposed) setError(e.message); });
    return () => { disposed = true; if (reader.readyState === FileReader.LOADING) reader.abort(); };
  }, [id, open, productId]);
  const openImage = () => { setError(''); setFull(false); setImage(''); setOpen(true); };
  return <li className="min-w-0 flex flex-col gap-2">
    {!open && <button type="button" className="nx-btn-secondary min-h-10" onClick={openImage}>Mở tài liệu {index}</button>}
    {open && (error ? <><p role="alert" className="text-error text-body-sm">{error}</p><button type="button" onClick={() => setOpen(false)} className="nx-btn-secondary min-h-10">Đóng</button></>
      : image ? <>
        <img src={image} alt={'Ảnh tài liệu ' + index} className={`max-w-full rounded-lg object-contain ${full ? 'w-full' : 'max-h-56'}`} />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setFull(!full)} aria-expanded={full} className="nx-btn-secondary min-h-10">{full ? 'Thu nhỏ ảnh' : 'Phóng to ảnh'}</button>
          <button type="button" onClick={() => setOpen(false)} className="nx-btn-secondary min-h-10">Đóng tài liệu {index}</button>
        </div>
      </>
        : <span role="status" className="text-body-sm">Đang tải tài liệu…</span>)}
  </li>;
}

export function DossierContent({ dossier, productId, snapshot }: { dossier: Dossier; productId?: string; snapshot?: boolean }) {
  const count = dossier.evidenceCount ?? dossier.evidenceIds?.length ?? 0;
  return <div className="min-w-0 flex flex-col gap-4" data-testid="dossier-content">
    {snapshot && <p className="text-body-sm text-on-surface-variant">Bản hồ sơ đã lưu khi mở bán trong phiên hoặc khi tạo đơn.</p>}
    <div className="flex flex-col gap-1">
      <p className="font-label-lg text-label-lg">{dossier.checkedAt ? 'Nhân viên đã đối chiếu tài liệu' : 'Người bán khai báo'}</p>
      <p className="text-body-sm text-on-surface-variant">Bản {dossier.revision} · {count} tài liệu{dossier.checkedAt ? ' · ' + time(dossier.checkedAt) : ''}</p>
      {dossier.checkedAt && <p className="text-body-sm text-on-surface-variant">Nhân viên đã đối chiếu thông tin với tài liệu do người bán gửi.</p>}
    </div>
    {dossier.appraisal && <div className="rounded-lg border border-outline-variant p-3">
      <p className="font-label-lg text-label-lg">Kết quả kiểm tra hồ sơ nội bộ</p>
      <p className="text-body-sm mt-1">{appraisalOutcomes[dossier.appraisal.outcome]} · {time(dossier.appraisal.completedAt)}</p>
      <p className="text-body-sm whitespace-pre-wrap [overflow-wrap:anywhere] mt-1">{dossier.appraisal.note}</p>
    </div>}
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">{[...dossierFields, ...cameraFields].filter(([key]) => dossier[key]).map(([key, label, length]) =>
      <div key={key} className={length > 300 ? 'sm:col-span-2' : undefined}>
        <dt className="font-label-md text-label-md text-on-surface-variant">{dossier.cameraModel && key === 'maker' ? 'Nhà sản xuất' : label}</dt>
        <dd className="mt-1 text-body-md whitespace-pre-wrap [overflow-wrap:anywhere]">{dossier[key]}</dd>
      </div>)}</dl>
    <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">{dossierAngles.map(([key, label]) => {
      const photo = dossier.photos[key];
      return photo && <li key={key}><a href={photo} target="_blank" rel="noopener noreferrer" className="block hover:underline">
        <ProductImage src={photo} alt={label} className="aspect-square w-full rounded-lg bg-surface-container object-contain" />
        <span className="text-body-sm">{label}</span>
      </a></li>;
    })}</ul>
    {productId && dossier.evidenceIds && <DossierEvidence productId={productId} ids={dossier.evidenceIds} />}
  </div>;
}

export function PublicDossierPanel({ area, id }: { area: 'products' | 'auctions'; id: string }) {
  const query = useQuery(publicDossier(area, id));
  if (!query.data?.revision) return null;
  return <section className="rounded-xl bg-surface-container-low p-4 sm:p-6 min-w-0" aria-label="Hồ sơ hiện vật">
    <h2 className="font-headline-sm text-headline-sm mb-4">Hồ sơ hiện vật</h2>
    <DossierContent dossier={query.data} snapshot={area === 'auctions'} />
  </section>;
}

export function OrderDossierPanel({ id }: { id: string }) {
  const query = useQuery(orderDossiers(id));
  if (!Array.isArray(query.data) || !query.data.length) return null;
  return <section className="rounded-xl bg-surface-container-low p-4 sm:p-6" aria-label="Hồ sơ hiện vật của đơn">
    <h2 className="font-headline-sm text-headline-sm">Hồ sơ hiện vật của đơn</h2>
    {query.data.map(({ productId, title, dossier }) => <article key={productId} className="mt-4">
      <h3 className="font-label-lg text-label-lg mb-2">{title}</h3>
      <DossierContent dossier={dossier} productId={productId} snapshot />
    </article>)}
  </section>;
}

export function ModerationDossierPanel({ id, pending }: { id: string; pending: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const query = useQuery(moderationDossier(id, expanded));
  const dossier = query.data;
  return <details onToggle={(event) => setExpanded(event.currentTarget.open)} className="rounded-lg border border-outline-variant p-3 my-1">
    <summary className="cursor-pointer font-label-md text-label-md">Hồ sơ hiện vật</summary>
    {expanded && <div className="flex flex-col gap-3 pt-3">
      <QueryState pending={query.isPending} error={query.error}>
        {dossier?.revision ? <DossierContent dossier={dossier} productId={id} /> : <p className="text-body-sm">Người bán chưa thêm hồ sơ.</p>}
      </QueryState>
      {pending && !dossier?.checkedAt && !!dossier?.evidenceIds?.length && <>
        <Notice tone="info" title="Phạm vi đối chiếu">Mở tài liệu và đối chiếu thông tin với hồ sơ đã khai trước khi xác nhận.</Notice>
        <ActionButton icon="check" refresh={[dossierKeys.root]} work={() => markDossierChecked(id, dossier.revision)}>Ghi nhận đã đối chiếu tài liệu</ActionButton>
      </>}
    </div>}
  </details>;
}
