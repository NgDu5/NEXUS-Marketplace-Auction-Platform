import { useState } from 'react';
import { shrinkPhoto } from '../../../shared/lib/photo';
import { Icon } from '../../../shared/ui/Icon';
import { PhotoInput } from '../../../shared/ui/PhotoInput';
import type { ApplicationDocument, DocumentKind } from '../sellerApplications';

const PER_KIND = 2;

/** Two photo slots of a seller application: the papers and the shop. A reviewer only approves what they can see. */
export function ApplicationPhotos({ value, onChange, business }: { value: ApplicationDocument[]; onChange: (next: ApplicationDocument[]) => void; business: boolean }) {
  return <div className="sm:col-span-2 flex flex-col gap-4">
    <Slot kind="PAPER" value={value} onChange={onChange}
      title={business ? 'Ảnh giấy đăng ký hộ kinh doanh / doanh nghiệp *' : 'Ảnh giấy tờ: CCCD mặt trước, mặt sau'}
      hint={business ? 'Chụp rõ toàn bộ trang có tên, mã số và người đại diện.' : 'Cá nhân cần ít nhất một ảnh: giấy tờ ở đây hoặc ảnh cửa hàng bên dưới.'} />
    <Slot kind="SHOP" value={value} onChange={onChange} title="Ảnh cửa hàng hoặc hàng hóa đang bán" hint="Ảnh thật của quầy, kho hoặc các món định đăng bán." />
  </div>;
}

function Slot({ kind, value, onChange, title, hint }: { kind: DocumentKind; value: ApplicationDocument[]; onChange: (next: ApplicationDocument[]) => void; title: string; hint: string }) {
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const mine = value.filter((d) => d.kind === kind);
  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setProblem(''); setBusy(true);
    try {
      const added: ApplicationDocument[] = [];
      for (const file of [...files].slice(0, PER_KIND - mine.length)) added.push({ kind, data: await shrinkPhoto(file) });
      onChange([...value, ...added]);
    } catch (e) { setProblem((e as Error).message); } finally { setBusy(false); }
  };
  return <div className="flex flex-col gap-2" data-testid={'photos-' + kind.toLowerCase()}>
    <span className="font-label-md text-label-md text-on-surface">{title}</span>
    <span className="font-label-sm text-label-sm text-on-surface-variant">{hint} Tối đa {PER_KIND} ảnh.</span>
    {mine.length > 0 && <ul className="flex flex-wrap gap-3">{mine.map((d, i) => <li key={d.data.slice(-40) + i} className="relative">
      <img src={d.data} alt={title + ' ' + (i + 1)} className="h-24 w-32 rounded-lg border border-outline-variant object-cover" />
      <button type="button" aria-label={'Bỏ ' + title.toLowerCase() + ' ' + (i + 1)} onClick={() => onChange(value.filter((x) => x !== d))}
        className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-surface-container-highest text-on-surface shadow"><Icon name="close" className="text-[16px]" /></button>
    </li>)}</ul>}
    {mine.length < PER_KIND && <PhotoInput accept="image/jpeg,image/png,image/webp" multiple disabled={busy} aria-label={title}
      onChange={(e) => { const files = e.target.files; void add(files); e.target.value = ''; }} />}
    {busy && <span className="font-label-sm text-label-sm text-on-surface-variant" role="status">Đang xử lý ảnh…</span>}
    {problem && <span className="font-label-sm text-label-sm text-error" role="alert">{problem}</span>}
  </div>;
}
