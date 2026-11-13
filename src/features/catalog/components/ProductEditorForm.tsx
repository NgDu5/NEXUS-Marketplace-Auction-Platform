import { useState } from 'react';
import { useRoute } from '../../../shared/lib/router';
import { saveProduct, uploadProductImage } from '../api';
import { IMAGE_ASSETS, toProductBody } from '../model';
import type { Category, Product } from '../types';
import { ApiError } from '../../../shared/api/client';
import { time } from '../../../shared/lib/format';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { ProductImage } from '../../../shared/ui/ProductImage';
import { SellerHeader } from '../../../shared/ui/SellerHeader';

const KEY = 'nexus.product-create-key';
const createKey = () => { try { const k = sessionStorage.getItem(KEY); if (k) return k; const n = 'product:' + crypto.randomUUID(); sessionStorage.setItem(KEY, n); return n; } catch { return 'product:' + crypto.randomUUID(); } };
const clearCreateKey = () => { try { sessionStorage.removeItem(KEY); } catch { /* ignore */ } };

export function ProductEditorForm({ current, categories, onSaved, mode }: { current?: Product; categories: readonly Category[]; onSaved: (p: Product) => Promise<void>; mode?: 'sale' | 'auction' }) {
  const { query } = useRoute();
  const auction = current ? current.sale_mode === 'AUCTION' : mode === 'auction';
  const [image, setImage] = useState(current?.main_image_ref || IMAGE_ASSETS[0][0]);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<Error | null>(null);
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true); setUploadError(null);
    try { setImage((await uploadProductImage(file)).url); } catch (err) { setUploadError(err as Error); } finally { setUploading(false); }
  };
  const [error, setError] = useState<Error | null>(null);
  const [categoryId, setCategoryId] = useState(current?.category_id || categories[0]?.id || '');
  const schema = categories.find((c) => c.id === categoryId)?.attribute_schema ?? [];
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setError(null);
    const body = toProductBody(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>, image, current);
    try { const saved = await saveProduct(body, current?.id, current ? undefined : createKey()); if (!current) clearCreateKey(); await onSaved(saved); }
    catch (err) { if (err instanceof ApiError && err.code === 'IDEMPOTENCY_CONFLICT') clearCreateKey(); setError(err as Error); } finally { setBusy(false); }
  };
  const section = (title: string, children: React.ReactNode) => <section className="rounded-xl bg-surface-container-low p-6"><div className="flex items-start justify-between gap-3 mb-5"><div className="flex items-start gap-3"><div><h2 className="font-headline-sm text-headline-sm">{title}</h2></div></div></div>{children}</section>;
  return <form onSubmit={(e) => void submit(e)}>
    <SellerHeader crumb={current ? 'Chỉnh sửa sản phẩm' : auction ? 'Đăng đấu giá' : 'Đăng bán'} title={current ? `Biên tập sản phẩm: ${current.title}` : auction ? 'Đăng sản phẩm đấu giá (độc bản)' : 'Đăng sản phẩm bán giá cố định'}
      actions={<><Link to="seller/products" className="nx-btn-secondary">Hủy</Link><button type="submit" disabled={busy} className="nx-btn uppercase tracking-wider"><Icon name="save" className="text-[18px]" />{busy ? 'Đang lưu…' : current ? 'Lưu thay đổi' : auction ? 'Đăng sản phẩm đấu giá' : 'Đăng bán'}</button></>} />
    {current && current.moderation_status === 'REJECTED' && <Notice tone="error" title="Sản phẩm bị từ chối" className="mb-6">{current.moderation_reason || 'Nhân viên không nêu lý do.'} Chỉnh sửa rồi gửi duyệt lại.</Notice>}
    {current && current.moderation_status === 'PENDING' && <Notice tone="info" title="Đang chờ nhân viên duyệt" className="mb-6">Sản phẩm chưa hiển thị công khai. Sửa nội dung hoặc ảnh sẽ đưa sản phẩm về trạng thái chờ duyệt.</Notice>}
    {current && current.moderation_status === 'APPROVED' && <Notice tone="ok" className="mb-6">Đã được duyệt. Sửa tên, mô tả, giá, ảnh hoặc danh mục sẽ phải duyệt lại.</Notice>}
    {query.get('saved') === '1' && <Notice tone="ok" title={`Đã lưu sản phẩm (phiên bản v${current?.version})`} className="mb-6">{current?.ever_stocked === false ? 'Sản phẩm chưa nhập tồn: vào Tồn kho để nhập số lượng trước khi bán hoặc tạo phiên đấu giá. ' : ''}Bước tiếp theo: {current?.moderation_status === 'DRAFT' || current?.moderation_status === 'REJECTED' ? 'gửi duyệt ở Danh sách sản phẩm; sản phẩm chỉ hiển thị công khai sau khi nhân viên duyệt.' : 'theo dõi trạng thái duyệt ở Danh sách sản phẩm.'}</Notice>}
    {auction && <Notice tone="info" title="Lưu ý khi đăng sản phẩm đấu giá" className="mb-6">Mỗi lot là một sản phẩm độc bản. Ảnh và mô tả phải đúng với hàng thật, người bán chịu trách nhiệm về tính xác thực. Không đăng hàng cấm, bảo vật quốc gia hoặc di vật, cổ vật thuộc sở hữu nhà nước. Nhân viên kiểm duyệt xem ảnh, mô tả, giá trị ước tính và căn cứ trước khi sản phẩm được lên phiên; giá trị mỗi lot bị giới hạn theo cấp tin cậy của người bán, xem mục Cấp tin cậy & gói.</Notice>}
    <ErrorMessage error={error} className="mb-6" />
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-8 flex flex-col gap-6">
        {section('Thông tin chung & danh mục', <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="nx-label sm:col-span-2">Tên sản phẩm *<input name="title" required maxLength={200} defaultValue={current?.title ?? ''} className="nx-input h-11" /></label>
          <label className="nx-label">Danh mục *<select name="categoryId" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="nx-input h-11">{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label className="nx-label sm:col-span-2">Mô tả chi tiết *<textarea name="description" required rows={5} defaultValue={current?.description ?? ''} className="nx-input" /></label>
        </div>)}
        {schema.length > 0 && section('Thông tin theo danh mục', <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" data-testid="category-fields">
          {schema.map((f) => <label key={categoryId + f.key} className="nx-label">{f.label}{f.required && auction ? ' *' : ''}
            {f.type === 'select'
              ? <select name={'attr.' + f.key} required={f.required && auction} defaultValue={current?.attributes?.[f.key] ?? ''} className="nx-input h-11"><option value="">Chọn…</option>{f.options.map((o) => <option key={o} value={o}>{o}</option>)}</select>
              : <input name={'attr.' + f.key} required={f.required && auction} maxLength={f.type === 'number' ? 4 : 120} inputMode={f.type === 'number' ? 'numeric' : undefined} pattern={f.type === 'number' ? '[0-9]{4}' : undefined} defaultValue={current?.attributes?.[f.key] ?? ''} className="nx-input h-11" />}
          </label>)}
        </div>)}
        <input type="hidden" name="condition" value={current?.condition || 'NEW'} />
        {section('Giá, tồn kho & xuất bản', <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="hidden" name="saleMode" value={auction ? 'AUCTION' : 'FIXED_PRICE'} />
          {current ? <div className="nx-label">Mã SKU (do hệ thống tạo, cố định)<output className="nx-input h-11 font-mono flex items-center opacity-80" data-testid="sku-readonly">{current.sku_code}</output></div>
            : auction ? <div className="nx-label">Số lượng<input type="hidden" name="initialQuantity" value="1" /><output className="nx-input h-11 flex items-center opacity-80">1 (sản phẩm độc bản)</output></div>
            : <label className="nx-label">Số lượng ban đầu<input name="initialQuantity" type="number" min={0} max={100000} step={1} defaultValue={0} className="nx-input h-11 tabular-nums" /><span className="font-body-sm text-body-sm text-outline">Để 0 nếu chưa có hàng trong kho.</span></label>}
          {auction ? <>
            <label className="nx-label">Giá trị ước tính (VNĐ) *<input name="estimatedValue" required inputMode="numeric" pattern="[0-9.]{5,13}" defaultValue={current?.estimated_value ?? ''} className="nx-input h-11 tabular-nums" data-testid="estimated-value" /><span className="font-body-sm text-body-sm text-outline">Từ 50.000 đến 100.000.000. Nhân viên kiểm duyệt xem cùng sản phẩm; giá khởi điểm phải từ 10% đến 100% mức này, giá mua ngay tối đa 150%.</span></label>
            {schema.length === 0 ? <label className="nx-label sm:col-span-2">Căn cứ giá trị ước tính *<textarea name="estimateBasis" required minLength={10} maxLength={500} rows={3} defaultValue={current?.estimate_basis ?? ''} className="nx-input" placeholder="Ví dụ: mua năm 2021, hóa đơn số ...; sản phẩm tương tự bán 4.500.000 ₫ tại ...; có giấy chứng nhận ..." data-testid="estimate-basis" /><span className="font-body-sm text-body-sm text-outline">Hóa đơn mua, giấy chứng nhận, đường dẫn sản phẩm tương tự đã bán... Tối thiểu 10 ký tự. Lot từ 20.000.000 ₫ nên có tài liệu chứng minh.</span></label> : <p className="sm:col-span-2 font-body-sm text-body-sm text-on-surface-variant">Nhân viên kiểm duyệt dựa vào các thông tin theo danh mục ở trên (năm, độ mới, xuất xứ, giấy tờ…) để đánh giá giá trị ước tính. Điền càng đầy đủ càng nhanh được duyệt.</p>}
          </> : <label className="nx-label">Giá niêm yết (VNĐ) *<input name="price" required inputMode="numeric" pattern="[0-9.]{4,13}" defaultValue={current ? current.price_amount : '1000000'} className="nx-input h-11 tabular-nums" /><span className="font-body-sm text-body-sm text-outline">Từ 1.000 ₫ đến 100.000.000 ₫</span></label>}
          <label className="nx-label">Trạng thái xuất bản *<select name="status" defaultValue={current?.status || 'ACTIVE'} className="nx-input h-11"><option value="ACTIVE">Đang bán</option><option value="DRAFT">Bản nháp</option><option value="INACTIVE">Tạm ẩn</option><option value="ARCHIVED">Lưu trữ</option></select></label>
        </div>)}
        {section('Hình ảnh đại diện', <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3" role="radiogroup" aria-label="Ảnh có sẵn">{IMAGE_ASSETS.map(([src, label]) => <button key={src} type="button" role="radio" aria-checked={image === src} onClick={() => setImage(src)} className={`relative rounded-lg overflow-hidden aspect-square border-2 ${image === src ? 'border-primary' : 'border-transparent hover:border-outline-variant'}`}><img src={src} alt="" className="w-full h-full object-cover" /><span className="absolute bottom-0 inset-x-0 bg-surface-dim/85 font-label-sm text-label-sm py-0.5">{label}</span></button>)}</div>
          <label className="nx-label">Tải ảnh lên (JPEG, PNG, WebP, GIF — tối đa 2 MB)<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploading} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} className="nx-input py-2" data-testid="image-upload" /></label>
          {uploading && <p className="font-body-sm text-body-sm text-outline" role="status">Đang tải ảnh…</p>}
          <ErrorMessage error={uploadError} />
          <label className="nx-label">Đường dẫn ảnh<input value={image} onChange={(e) => setImage(e.target.value)} required className="nx-input h-11 font-mono text-[12px]" /></label>
        </div>)}
      </div>
      <aside className="xl:col-span-4 flex flex-col gap-6">
        <div className="rounded-xl bg-surface-container-low p-5"><h3 className="font-headline-sm text-headline-sm">Xem trước thẻ sản phẩm</h3><div className="mt-3 rounded-lg overflow-hidden bg-surface-container"><ProductImage src={image} alt="" className="w-full aspect-[4/3] object-cover" /><p className="p-3 font-label-md text-label-md text-on-surface-variant">Ảnh hiển thị trên catalog và phiên đấu giá mới.</p></div></div>
        {current && <div className="rounded-xl bg-surface-container-low p-5 font-body-sm text-body-sm"><p className="font-label-sm text-label-sm uppercase text-outline mb-2">Thông tin hệ thống</p><dl className="grid grid-cols-2 gap-1"><dt className="text-outline">Mã định danh</dt><dd className="font-mono text-[11px] break-all">{current.id.slice(0, 13)}</dd><dt className="text-outline">Phiên bản</dt><dd>v{current.version}</dd><dt className="text-outline">Khả dụng</dt><dd>{current.ever_stocked === false ? 'Chưa nhập tồn' : `${current.available_quantity} chiếc`}</dd><dt className="text-outline">Đọc lúc</dt><dd>{time(new Date().toISOString())}</dd></dl></div>}
      </aside>
    </div>
  </form>;
}
