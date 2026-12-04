import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRoute } from '../../../shared/lib/router';
import { saveProduct, uploadProductImage } from '../api';
import { MAX_DOCUMENTS, MAX_PHOTOS, WITH_PAPERS, attributesOf, toProductBody, validateProduct, type FieldErrors } from '../model';
import type { Category, Product } from '../types';
import { ApiError } from '../../../shared/api/client';
import { time } from '../../../shared/lib/format';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';
import { PhotoInput } from '../../../shared/ui/PhotoInput';
import { SellerHeader } from '../../../shared/ui/SellerHeader';
import { generateDescriptionDraft, programQuery } from '../../program/api';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { MoneyInput } from '../../../shared/ui/MoneyInput';
import { HighPriceNotice } from '../../../shared/ui/HighPriceNotice';
import { isHighPrice } from '../../../shared/lib/price';

const KEY = 'nexus.product-create-key';
const createKey = () => { try { const k = sessionStorage.getItem(KEY); if (k) return k; const n = 'product:' + crypto.randomUUID(); sessionStorage.setItem(KEY, n); return n; } catch { return 'product:' + crypto.randomUUID(); } };
const clearCreateKey = () => { try { sessionStorage.removeItem(KEY); } catch { /* ignore */ } };
const IMAGE_TYPES = 'image/jpeg,image/png,image/webp';

export function ProductEditorForm({ current, categories, onSaved, mode }: { current?: Product; categories: readonly Category[]; onSaved: (p: Product) => Promise<void>; mode?: 'sale' | 'auction' }) {
  const { query } = useRoute();
  const formRef = useRef<HTMLFormElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const draftVersion = useRef(0);
  const pack = useQuery(programQuery()).data?.limits?.package_code;
  const canDraft = pack === 'VIP' || pack === 'PRO';
  const auction = current ? current.sale_mode === 'AUCTION' : mode === 'auction';
  // the first photo is the cover; the rest are the other angles
  const [images, setImages] = useState<string[]>(current ? [current.main_image_ref, ...(current.gallery ?? [])] : []);
  const image = images[0] ?? '';
  const [documents, setDocuments] = useState<string[]>(current?.documents ?? []);
  const [uploading, setUploading] = useState<'image' | 'documents' | null>(null);
  const [uploadError, setUploadError] = useState<Error | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [categoryId, setCategoryId] = useState(current?.category_id || categories[0]?.id || '');
  const [papers, setPapers] = useState(current?.attributes?.papers ?? '');
  const [description, setDescription] = useState(current?.description ?? '');
  const [draft, setDraft] = useState('');
  const [draftPending, setDraftPending] = useState(false);
  const [draftError, setDraftError] = useState<Error | null>(null);
  const [amount, setAmount] = useState(String((auction ? current?.estimated_value : current?.price_amount) ?? ''));
  const [agreed, setAgreed] = useState(false);
  const schema = categories.find((c) => c.id === categoryId)?.attribute_schema ?? [];
  const visibleSchema = schema.filter((f) => f.key !== 'freshness');
  const showDocuments = schema.some((f) => f.key === 'papers') && papers === WITH_PAPERS;
  const dropError = (name: string) => setErrors((all) => { if (!all[name]) return all; const rest = { ...all }; delete rest[name]; return rest; });

  const generateDraft = async () => {
    if (!formRef.current) return;
    const form = Object.fromEntries(new FormData(formRef.current)) as Record<string, string>;
    if (!form.title.trim()) {
      setErrors((all) => ({ ...all, title: 'Nhập tên sản phẩm trước khi tạo bản nháp.' }));
      formRef.current.querySelector<HTMLInputElement>('[name="title"]')?.focus();
      return;
    }
    const version = draftVersion.current;
    setDraftPending(true);
    setDraftError(null);
    setDraft('');
    try {
      const result = await generateDescriptionDraft({ title: form.title, categoryId: form.categoryId, condition: form.condition, attributes: attributesOf(form) });
      if (version === draftVersion.current) setDraft(result.description);
    } catch (err) {
      if (version === draftVersion.current) setDraftError(err as Error);
    } finally {
      setDraftPending(false);
    }
  };

  const applyDraft = () => {
    setDescription(draft);
    setDraft('');
    dropError('description');
    descriptionRef.current?.focus();
  };

  const pickImages = async (files: FileList | null) => {
    const list = Array.from(files ?? []).slice(0, MAX_PHOTOS - images.length);
    if (!list.length) return;
    setUploading('image'); setUploadError(null);
    const added: string[] = [];
    try { for (const file of list) added.push((await uploadProductImage(file)).url); } catch (err) { setUploadError(err as Error); }
    finally { if (added.length) { setImages((all) => [...all, ...added.filter((x) => !all.includes(x))]); dropError('image'); } setUploading(null); }
  };
  const pickDocuments = async (files: FileList | null) => {
    const list = Array.from(files ?? []).slice(0, MAX_DOCUMENTS - documents.length);
    if (!list.length) return;
    setUploading('documents'); setUploadError(null);
    const added: string[] = [];
    try { for (const file of list) added.push((await uploadProductImage(file)).url); } catch (err) { setUploadError(err as Error); }
    finally { if (added.length) { setDocuments((all) => [...all, ...added]); dropError('documents'); } setUploading(null); }
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const found = validateProduct(form, { auction, isNew: !current, image, documents, schema });
    if (!agreed) found.rules = 'Đọc quy định đăng bán và đánh dấu cam đoan trước khi lưu.';
    setErrors(found); setError(null);
    if (Object.keys(found).length > 0) { requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); return; }
    const freshness = schema.find((f) => f.key === 'freshness');
    if (auction && freshness && !form['attr.freshness'] && freshness.options.length > 0) {
      const existing = current?.attributes?.freshness;
      form['attr.freshness'] = existing && freshness.options.includes(existing)
        ? existing
        : form.condition === 'USED'
          ? (freshness.options.find((o) => o.toLowerCase().includes('đã qua sử dụng')) ?? freshness.options[freshness.options.length - 1])
          : freshness.options[0];
    }
    setBusy(true);
    // an auction product always sends its evidence photos; a fixed-price one only when its category says there are papers
    const body = toProductBody(form, image, current, auction || showDocuments ? documents : [], images.slice(1));
    try { const saved = await saveProduct(body, current?.id, current ? undefined : createKey()); if (!current) clearCreateKey(); await onSaved(saved); }
    catch (err) { if (err instanceof ApiError && err.code === 'IDEMPOTENCY_CONFLICT') clearCreateKey(); setError(err as Error); } finally { setBusy(false); }
  };

  const bad = (name: string) => errors[name] ? { 'aria-invalid': true as const, 'aria-describedby': 'err-' + name } : {};
  const why = (name: string) => errors[name] ? <span id={'err-' + name} className="flex items-start gap-1 font-body-sm text-body-sm text-error" role="alert"><Icon name="error" className="text-[16px] mt-0.5" />{errors[name]}</span> : null;
  const problems = Object.values(errors);
  const evidenceUpload = (lead: string) => <div className="flex flex-col gap-3" data-testid="documents">
    <p className="font-body-sm text-body-sm text-on-surface-variant">{lead}</p>
    {documents.length > 0 && <ul className="grid grid-cols-3 sm:grid-cols-5 gap-3">{documents.map((src, i) => <li key={src} className="relative aspect-square overflow-hidden rounded-lg bg-surface-container">
      <ProductImage src={src} alt={`Ảnh chứng từ ${i + 1}`} className="h-full w-full object-cover" />
      <button type="button" aria-label={`Bỏ ảnh giấy tờ ${i + 1}`} onClick={() => setDocuments((all) => all.filter((x) => x !== src))} className="absolute right-1 top-1 inline-flex size-8 items-center justify-center rounded-full bg-surface-dim/90 text-on-surface hover:bg-surface-dim focus-visible:outline-2 focus-visible:outline-primary"><Icon name="close" className="text-[18px]" /></button>
    </li>)}</ul>}
    {documents.length < MAX_DOCUMENTS && <label className="nx-label">Tải ảnh chứng từ ({documents.length}/{MAX_DOCUMENTS}){showDocuments ? ' *' : ''}<PhotoInput multiple accept={IMAGE_TYPES} disabled={uploading === 'documents'} onChange={(e) => { void pickDocuments(e.target.files); e.target.value = ''; }} data-testid="documents-upload" {...bad('documents')} /></label>}
    {errors.documents && documents.length >= MAX_DOCUMENTS ? null : why('documents')}
    {uploading === 'documents' && <p className="font-body-sm text-body-sm text-outline" role="status">Đang tải ảnh chứng từ…</p>}
  </div>;
  const evidenceLead = 'Hóa đơn mua, giấy chứng nhận, giấy giám định, ảnh tem nhãn… Nhân viên kiểm duyệt và người mua đều xem được: che số CCCD, địa chỉ nhà và số điện thoại trước khi tải.';

  const section = (title: string, children: React.ReactNode, lead?: string) => <section className="rounded-xl bg-surface-container-low p-6"><div className="mb-5"><h2 className="font-headline-sm text-headline-sm">{title}</h2>{lead && <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{lead}</p>}</div>{children}</section>;

  return <form ref={formRef} noValidate onSubmit={(e) => void submit(e)} onInput={(e) => {
    const name = (e.target as HTMLInputElement).name;
    if (name) dropError(name);
    if (name === 'title' || name === 'categoryId' || name === 'condition' || name?.startsWith('attr.')) {
      draftVersion.current += 1;
      setDraft('');
      setDraftError(null);
    }
  }}>
    <SellerHeader crumb={current ? 'Chỉnh sửa sản phẩm' : auction ? 'Đăng đấu giá' : 'Đăng bán'} title={current ? `Biên tập sản phẩm: ${current.title}` : auction ? 'Đăng sản phẩm đấu giá (độc bản)' : 'Đăng sản phẩm bán giá cố định'}
      actions={<><Link to="seller/products" className="nx-btn-secondary">Hủy</Link><button type="submit" disabled={busy || uploading !== null} className="nx-btn uppercase tracking-wider"><Icon name="save" className="text-[18px]" />{busy ? 'Đang lưu…' : current ? 'Lưu thay đổi' : auction ? 'Đăng sản phẩm đấu giá' : 'Đăng bán'}</button></>} />
    {current && current.moderation_status === 'REJECTED' && <Notice tone="error" title="Sản phẩm bị từ chối" className="mb-6">{current.moderation_reason || 'Nhân viên không nêu lý do.'} Chỉnh sửa rồi gửi duyệt lại.</Notice>}
    {current && current.moderation_status === 'PENDING' && <Notice tone="info" title="Đang chờ nhân viên duyệt" className="mb-6">Sản phẩm chưa hiển thị công khai. Sửa nội dung hoặc ảnh sẽ đưa sản phẩm về trạng thái chờ duyệt.</Notice>}
    {current && current.moderation_status === 'APPROVED' && <Notice tone="ok" className="mb-6">Đã được duyệt. Sửa tên, mô tả, giá, ảnh hoặc danh mục sẽ phải duyệt lại.</Notice>}
    {query.get('saved') === '1' && <Notice tone="ok" className="mb-6"><span className="font-label-lg text-label-lg text-on-surface">Lưu thành công</span></Notice>}
    {!current && <Notice tone="info" title="Sản phẩm hiển thị sau khi được duyệt" className="mb-6">Sau khi lưu, hãy gửi duyệt ở Danh sách sản phẩm. Nhân viên kiểm tra rồi mới đưa sản phẩm lên sàn; bạn không cần chọn trạng thái xuất bản.</Notice>}
    {auction && <Notice tone="info" title="Lưu ý khi đăng sản phẩm đấu giá" className="mb-6">Mỗi phiên đấu giá một sản phẩm độc bản. Ảnh và mô tả phải đúng với hàng thật, người bán chịu trách nhiệm về tính xác thực. Không đăng hàng cấm, bảo vật quốc gia hoặc di vật, cổ vật thuộc sở hữu nhà nước. Nhân viên kiểm duyệt xem ảnh, mô tả, giá trị ước tính và căn cứ trước khi sản phẩm được lên phiên; giá trị mỗi phiên bị giới hạn theo cấp tin cậy của người bán, xem mục Cấp tin cậy & gói.</Notice>}
    <ErrorMessage error={error} className="mb-6" />
    {problems.length > 0 && <div className="mb-6 rounded-lg border border-error/40 bg-error-container/20 px-4 py-3 text-error font-body-sm text-body-sm" role="alert" data-testid="form-problems"><strong>Còn {problems.length} mục cần sửa trước khi lưu.</strong> Các mục được báo ngay dưới từng ô.</div>}
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-8 flex flex-col gap-6">
        {section('Thông tin chung & danh mục', <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="nx-label sm:col-span-2">Tên sản phẩm *<input name="title" maxLength={200} defaultValue={current?.title ?? ''} className="nx-input h-11" {...bad('title')} />{why('title')}</label>
          <label className="nx-label">Danh mục *<select name="categoryId" value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPapers(''); }} className="nx-input h-11" {...bad('categoryId')}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>{why('categoryId')}</label>
          <label className="nx-label">Tình trạng sản phẩm *<select name="condition" defaultValue={current?.condition ?? 'NEW'} className="nx-input h-11"><option value="NEW">Mới</option><option value="USED">Đã qua sử dụng</option></select></label>
          <label className="nx-label sm:col-span-2">Mô tả chi tiết *<textarea ref={descriptionRef} name="description" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} className="nx-input" {...bad('description')} />{why('description')}</label>
          {canDraft && <section className="sm:col-span-2 flex flex-col items-start gap-2" aria-label="Bản nháp mô tả" aria-busy={draftPending}>
            <button type="button" className="nx-btn-secondary min-h-11" disabled={draftPending || busy || !categoryId} onClick={() => void generateDraft()}>{draftPending ? 'Đang tạo bản nháp…' : 'Tạo bản nháp mô tả'}</button>
            <ErrorMessage error={draftError} />
            {draft && <div className="w-full rounded-lg border border-outline-variant p-4 flex flex-col gap-3">
              <div aria-live="polite">
                <p className="font-label-lg text-label-lg">Xem trước bản nháp</p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">Bản nháp dựa trên thông tin bạn đã nhập. Hãy kiểm tra trước khi dùng.</p>
                <p className="whitespace-pre-wrap break-words font-body-md text-body-md mt-3" data-testid="description-draft">{draft}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="nx-btn min-h-11" onClick={applyDraft}>{description.trim() ? 'Thay mô tả bằng bản nháp' : 'Dùng bản nháp'}</button>
                <button type="button" className="nx-btn-ghost min-h-11" onClick={() => setDraft('')}>Bỏ bản nháp</button>
              </div>
            </div>}
          </section>}
        </div>)}
        {visibleSchema.length > 0 && section('Thông tin theo danh mục', <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" data-testid="category-fields">
          {visibleSchema.map((f) => { const name = 'attr.' + f.key; return <label key={categoryId + f.key} className="nx-label">{f.label}{f.required && auction ? ' *' : ''}
            {f.type === 'select'
              ? <select name={name} {...(f.key === 'papers' ? { value: papers, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => setPapers(e.target.value) } : { defaultValue: current?.attributes?.[f.key] ?? '' })} className="nx-input h-11" {...bad(name)}><option value="">Chọn…</option>{f.options.map((o) => <option key={o} value={o}>{o}</option>)}</select>
              : <input name={name} maxLength={f.type === 'number' ? 4 : 120} inputMode={f.type === 'number' ? 'numeric' : undefined} defaultValue={current?.attributes?.[f.key] ?? ''} className="nx-input h-11" {...bad(name)} />}
            {why(name)}
          </label>; })}
        </div>, auction ? 'Nhân viên kiểm duyệt dựa vào các thông tin này để đánh giá giá trị ước tính. Điền càng đầy đủ càng nhanh được duyệt.' : undefined)}
        {section('Giá & tồn kho', <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="hidden" name="saleMode" value={auction ? 'AUCTION' : 'FIXED_PRICE'} />
          {current ? <div className="nx-label">Mã SKU (do hệ thống tạo, cố định)<output className="nx-input h-11 font-mono flex items-center opacity-80" data-testid="sku-readonly">{current.sku_code}</output></div>
            : auction ? <div className="nx-label">Số lượng<input type="hidden" name="initialQuantity" value="1" /><output className="nx-input h-11 flex items-center opacity-80">1 (sản phẩm độc bản)</output></div>
            : <label className="nx-label">Số lượng ban đầu<input name="initialQuantity" inputMode="numeric" defaultValue="0" className="nx-input h-11 tabular-nums" {...bad('initialQuantity')} /><span className="font-body-sm text-body-sm text-outline">Để 0 nếu chưa có hàng trong kho.</span>{why('initialQuantity')}</label>}
          {auction ? <>
            <label className="nx-label">Giá trị ước tính (VNĐ) *<MoneyInput name="estimatedValue" onValue={setAmount} defaultValue={current?.estimated_value} className="nx-input h-11 tabular-nums" data-testid="estimated-value" {...bad('estimatedValue')} /><span className="font-body-sm text-body-sm text-outline">Từ 50.000 đến 100.000.000. Giá khởi điểm phải từ 10% đến 100% mức này; giá mua ngay từ 130% giá khởi điểm.</span>{why('estimatedValue')}</label>
            {schema.length === 0 && <label className="nx-label sm:col-span-2">Căn cứ giá trị ước tính *<textarea name="estimateBasis" maxLength={500} rows={3} defaultValue={current?.estimate_basis ?? ''} className="nx-input" placeholder="Ví dụ: mua năm 2021, hóa đơn số ...; sản phẩm tương tự bán 4.500.000 ₫ tại ...; có giấy chứng nhận ..." data-testid="estimate-basis" {...bad('estimateBasis')} /><span className="font-body-sm text-body-sm text-outline">Hóa đơn mua, giấy chứng nhận, đường dẫn sản phẩm tương tự đã bán... Tối thiểu 10 ký tự. Phiên từ 20.000.000 ₫ nên có tài liệu chứng minh.</span>{why('estimateBasis')}</label>}
          </> : <label className="nx-label">Giá niêm yết (VNĐ) *<MoneyInput name="price" onValue={setAmount} defaultValue={current?.price_amount} className="nx-input h-11 tabular-nums" {...bad('price')} /><span className="font-body-sm text-body-sm text-outline">Từ 1.000 ₫ đến 100.000.000 ₫</span>{why('price')}</label>}
          {auction && <div className="sm:col-span-2"><p className="font-label-md text-label-md text-on-surface mb-1">Ảnh chứng từ cho giá trị ước tính</p>{evidenceUpload(evidenceLead)}</div>}
          {isHighPrice(amount) && <HighPriceNotice className="sm:col-span-2" />}
        </div>)}
        {section('Ảnh sản phẩm', <div className="flex flex-col gap-4">
          {images.length > 0 && <ul className="grid grid-cols-3 sm:grid-cols-4 gap-3" data-testid="product-photos">{images.map((src, i) => <li key={src} className="flex flex-col gap-1">
            <div className="relative aspect-square overflow-hidden rounded-lg bg-surface-container">
              <ProductImage src={src} alt={i === 0 ? 'Ảnh bìa đã tải lên' : `Ảnh góc ${i + 1}`} className="h-full w-full object-cover" />
              {i === 0 && <span className="absolute left-1 top-1 nx-chip bg-primary text-on-primary">Ảnh bìa</span>}
              <button type="button" aria-label={`Bỏ ảnh ${i + 1}`} onClick={() => setImages((all) => all.filter((x) => x !== src))} className="absolute right-1 top-1 inline-flex size-8 items-center justify-center rounded-full bg-surface-dim/90 text-on-surface hover:bg-surface-dim focus-visible:outline-2 focus-visible:outline-primary"><Icon name="close" className="text-[18px]" /></button>
            </div>
            {i > 0 && <button type="button" className="font-label-sm text-label-sm text-primary hover:underline min-h-8" onClick={() => setImages((all) => [src, ...all.filter((x) => x !== src)])}>Đặt làm ảnh bìa</button>}
          </li>)}</ul>}
          {images.length < MAX_PHOTOS && <label className="nx-label">{images.length ? 'Thêm ảnh góc khác' : 'Tải ảnh lên *'} ({images.length}/{MAX_PHOTOS}, JPEG, PNG, WebP, mỗi ảnh tối đa 2 MB)<PhotoInput multiple accept={IMAGE_TYPES} disabled={uploading === 'image'} onChange={(e) => { void pickImages(e.target.files); e.target.value = ''; }} data-testid="image-upload" {...bad('image')} />{why('image')}</label>}
          {uploading === 'image' && <p className="font-body-sm text-body-sm text-outline" role="status">Đang tải ảnh…</p>}
          <p className="font-body-sm text-body-sm text-on-surface-variant">Chụp nhiều góc: mặt trước, mặt sau, cạnh, đáy, dấu hiệu nhận biết và chỗ hư hỏng. Ảnh đầu tiên là ảnh bìa. Ảnh phải do bạn chụp hoặc có quyền sử dụng và đúng với hàng thật.</p>
        </div>)}
        {!auction && showDocuments && section('Ảnh giấy tờ kèm theo', evidenceUpload(evidenceLead))}
        {section('Quy định đăng bán', <div className="flex flex-col gap-3" data-testid="listing-rules">
          <ul className="list-disc pl-5 flex flex-col gap-1 font-body-sm text-body-sm text-on-surface-variant">
            <li>Không đăng hàng cấm, hàng giả, hàng không rõ nguồn gốc, bảo vật quốc gia, di vật, cổ vật thuộc sở hữu nhà nước hoặc động vật hoang dã và sản phẩm từ chúng.</li>
            <li>Ảnh phải là ảnh thật của món đang bán; mô tả nêu đúng tình trạng, lỗi và phần đã phục chế.</li>
            <li>Giá phải đúng với giá trị thật. Giá trên 10.000.000 ₫ nên kèm chứng từ; giá cao bất thường có thể bị từ chối.</li>
            <li>Vi phạm có thể bị gỡ sản phẩm, giữ tiền đơn liên quan và khóa quyền bán. Xem <a href="#/policies/seller" target="_blank" rel="noreferrer" className="text-primary underline">Điều khoản người bán</a>.</li>
          </ul>
          <label className="flex cursor-pointer items-start gap-2.5 font-body-sm text-body-sm text-on-surface"><Checkbox testId="listing-agree" checked={agreed} onChange={(e) => { setAgreed(e.target.checked); dropError('rules'); }} {...bad('rules')} />Tôi cam đoan sản phẩm không vi phạm quy định trên, thông tin và giá khai là đúng, và chịu trách nhiệm nếu sai.</label>
          {why('rules')}
        </div>)}
        <ErrorMessage error={uploadError} />
      </div>
      <aside className="xl:col-span-4 flex flex-col gap-6">
        <div className="rounded-xl bg-surface-container-low p-5"><h3 className="font-headline-sm text-headline-sm">Xem trước thẻ sản phẩm</h3><div className="mt-3 rounded-lg overflow-hidden bg-surface-container">{image ? <ProductImage src={image} alt="" className="w-full aspect-[4/3] object-cover" /> : <div className="grid aspect-[4/3] w-full place-items-center text-outline"><Icon name="image" className="text-[40px]" /></div>}<p className="p-3 font-label-md text-label-md text-on-surface-variant">{image ? 'Ảnh hiển thị trên catalog và phiên đấu giá mới.' : 'Chưa có ảnh: tải ảnh lên để xem trước.'}</p></div></div>
        {current && <div className="rounded-xl bg-surface-container-low p-5 font-body-sm text-body-sm"><p className="font-label-sm text-label-sm text-outline mb-2">Thông tin hệ thống</p><dl className="grid grid-cols-2 gap-1"><dt className="text-outline">Mã định danh</dt><dd className="font-mono text-[11px] break-all">{current.id.slice(0, 13)}</dd><dt className="text-outline">Phiên bản</dt><dd>v{current.version}</dd><dt className="text-outline">Khả dụng</dt><dd>{current.ever_stocked === false ? 'Chưa nhập tồn' : `${current.available_quantity} chiếc`}</dd><dt className="text-outline">Đọc lúc</dt><dd>{time(new Date().toISOString())}</dd></dl></div>}
      </aside>
    </div>
  </form>;
}
