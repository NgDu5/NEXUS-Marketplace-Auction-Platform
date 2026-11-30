import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogKeys } from '../api';
import { cameraFields, dossierAngles, dossierFields, dossierKeys, ownDossier, saveDossier, uploadDossierEvidence, uploadDossierPhoto, type Declaration, type Dossier, type DossierAngle } from '../dossier';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { PhotoInput } from '../../../shared/ui/PhotoInput';
import { ProductImage } from '../../../shared/ui/ProductImage';
import { DossierEvidence } from './DossierPanel';
import { SellerAppraisalPanel } from './SellerAppraisalPanel';
import { isHiddenPage } from '../../../shared/lib/hiddenPages';

const fieldClass = 'w-full min-w-0 rounded-lg border border-outline-variant bg-surface px-3 py-2 focus-visible:outline-2 focus-visible:outline-primary';
const photoTypes = 'image/jpeg,image/png,image/webp';
const blank: Declaration = {
  revision: 0, maker: '', period: '', material: '', dimensions: '', marks: '',
  conditionDescription: '', provenance: '', photos: {}, evidenceIds: [],
};

export function DossierEditor({ id, focus, camera, published }: { id: string; focus: boolean; camera: boolean; published: boolean }) {
  const query = useQuery(ownDossier(id));
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (focus && section.current) {
      section.current.scrollIntoView?.({ block: 'start' });
      section.current.focus();
    }
  }, [focus]);
  return <section ref={section} tabIndex={-1} className="rounded-xl bg-surface-container-low p-4 sm:p-6 mt-6 scroll-mt-6" aria-label="Hồ sơ hiện vật">
    <h2 className="font-headline-sm text-headline-sm">Hồ sơ hiện vật</h2>
    <p className="text-body-sm text-on-surface-variant mt-2 mb-4">Hồ sơ {camera ? 'máy ảnh cổ điển' : 'gốm nghệ thuật'} là phần tùy chọn. Ảnh hiện vật được công khai sau khi duyệt. Chỉ bạn và nhân viên được phân quyền có thể mở ảnh giấy tờ.</p>
    {camera && <p className="text-body-sm text-on-surface-variant mb-4">Chỉ bốn ký tự cuối của số sê-ri dài được công khai trong phần khai báo. Để giữ kín số đầy đủ, đưa ảnh chụp rõ số vào phần giấy tờ riêng tư.</p>}
    <QueryState pending={query.isPending} error={query.error}>
      <DossierForm key={query.data?.revision ?? 0} id={id} camera={camera} existing={query.data?.revision ? query.data : null} />
      {!isHiddenPage('operations/dossier-appraisals') && !!query.data?.revision && <SellerAppraisalPanel id={id} revision={query.data.revision} published={published} />}
    </QueryState>
  </section>;
}

function DossierForm({ id, camera, existing }: { id: string; camera: boolean; existing: Dossier | null }) {
  const client = useQueryClient();
  const fields = camera ? [...dossierFields, ...cameraFields] : dossierFields;
  const [draft, setDraft] = useState<Declaration>(() => existing ? {
    ...blank, revision: existing.revision, photos: existing.photos, evidenceIds: existing.evidenceIds ?? [],
    ...Object.fromEntries(fields.map(([name]) => [name, existing[name] ?? ''])),
  } : blank);
  const [working, setWorking] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function addPhoto(angle: DossierAngle, file: File) {
    setError('');
    setSaved(false);
    setWorking(angle);
    try {
      const { url } = await uploadDossierPhoto(file);
      setDraft((previous) => ({ ...previous, photos: { ...previous.photos, [angle]: url } }));
    } catch (e) { setError((e as Error).message); }
    finally { setWorking(''); }
  }

  async function addEvidence(file: File) {
    setError('');
    setSaved(false);
    setWorking('evidence');
    try {
      const { id: evidence } = await uploadDossierEvidence(id, file);
      setDraft((previous) => ({ ...previous, evidenceIds: [...previous.evidenceIds, evidence] }));
    } catch (e) { setError((e as Error).message); }
    finally { setWorking(''); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSaved(false);
    if (!draft.photos.front || !draft.photos.base) {
      setError('Tải ảnh mặt trước và ảnh đáy hiện vật trước khi lưu.');
      return;
    }
    setWorking('save');
    try {
      const next = await saveDossier(id, draft);
      setDraft((previous) => ({ ...previous, revision: next.revision }));
      setSaved(true);
      await Promise.all([catalogKeys.sellerProducts, catalogKeys.product(id), catalogKeys.moderation].map(queryKey => client.invalidateQueries({ queryKey })));
      await client.invalidateQueries({ queryKey: dossierKeys.root, refetchType: 'none' });
    } catch (e) { setError((e as Error).message); }
    finally { setWorking(''); }
  }

  return <form onSubmit={submit} className="flex flex-col gap-5" data-testid="dossier-editor">
    {existing?.revision && <p className="text-body-sm text-on-surface-variant">Bản {draft.revision} đã lưu. Khi sửa hồ sơ của sản phẩm đã duyệt, Nexus chuyển sản phẩm về hàng chờ kiểm duyệt.</p>}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{fields.map(([name, label, maxLength, required]) => {
      const long = maxLength > 300;
      const change = (value: string) => { setSaved(false); setDraft((previous) => ({ ...previous, [name]: value })); };
      return <label key={name} className={long ? 'sm:col-span-2 flex flex-col gap-1' : 'flex flex-col gap-1'}>
        <span className="font-label-md text-label-md">{camera && name === 'maker' ? 'Nhà sản xuất' : label}{required ? ' *' : ''}</span>
        {long ? <textarea rows={3} maxLength={maxLength} name={name} required={required} value={draft[name] ?? ''} onChange={event => change(event.target.value)} className={fieldClass} /> :
          <input maxLength={maxLength} name={name} required={required} value={draft[name] ?? ''} onChange={event => change(event.target.value)} className={fieldClass} />}
      </label>;
    })}</div>
    <fieldset className="min-w-0">
      <legend className="font-label-lg text-label-lg">Ảnh hiện vật</legend>
      <p className="text-body-sm text-on-surface-variant mt-1 mb-3">Bắt buộc ảnh mặt trước và đáy. Nhận JPEG, PNG hoặc WebP, tối đa 2 MB mỗi ảnh.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">{dossierAngles.map(([angle, label]) => {
        const photo = draft.photos[angle];
        return <div key={angle} className="min-w-0 rounded-lg bg-surface-container p-3 flex flex-col items-start gap-2">
          <span className="font-label-md text-label-md">{label}</span>
          {photo && <ProductImage src={photo} alt={label} className="max-h-28 max-w-full rounded-md object-contain" />}
          <PhotoInput accept={photoTypes} aria-label={'Tải ảnh ' + label.toLowerCase()} disabled={!!working} selectedName={working === angle ? 'Đang tải…' : undefined}
            onChange={event => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ''; if (file) void addPhoto(angle, file); }} />
          {photo && <button type="button" disabled={!!working} className="min-h-9 text-body-sm text-primary hover:underline" onClick={() => {
            setSaved(false);
            setDraft(previous => {
              const photos = { ...previous.photos };
              delete photos[angle];
              return { ...previous, photos };
            });
          }}>Gỡ ảnh {label.toLowerCase()}</button>}
        </div>;
      })}</div>
    </fieldset>
    <fieldset className="min-w-0">
      <legend className="font-label-lg text-label-lg">Tài liệu nguồn gốc</legend>
      <p className="text-body-sm text-on-surface-variant mt-1 mb-3">Có thể tải ảnh hóa đơn, chứng thư hoặc tài liệu chuyển nhượng. Tối đa 5 ảnh, mỗi ảnh không quá 2 MB.</p>
      <PhotoInput accept={photoTypes} aria-label="Tải ảnh tài liệu nguồn gốc" disabled={!!working || draft.evidenceIds.length >= 5}
        selectedName={working === 'evidence' ? 'Đang tải…' : undefined}
        onChange={event => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ''; if (file) void addEvidence(file); }} />
      {draft.evidenceIds.length > 0 && <div className="mt-3 flex flex-col gap-2">
        <DossierEvidence productId={id} ids={draft.evidenceIds} />
        <div className="flex flex-wrap gap-3">{draft.evidenceIds.map((evidence, index) =>
          <button key={evidence} type="button" disabled={!!working} className="min-h-9 text-primary hover:underline text-body-sm"
            onClick={() => { setSaved(false); setDraft(previous => ({ ...previous, evidenceIds: previous.evidenceIds.filter(value => value !== evidence) })); }}>Gỡ tài liệu {index + 1}</button>)}</div>
      </div>}
    </fieldset>
    {error && <Notice tone="error" title="Chưa lưu được hồ sơ">{error}</Notice>}
    {saved && <Notice tone="ok" title="Đã lưu hồ sơ hiện vật">Bản {draft.revision} đã được lưu.</Notice>}
    <button type="submit" className="nx-btn min-h-11 self-start" disabled={!!working}>{working === 'save' ? 'Đang lưu…' : 'Lưu hồ sơ'}</button>
  </form>;
}
