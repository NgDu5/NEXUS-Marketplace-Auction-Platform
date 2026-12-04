import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType, type MouseEvent, type FormEvent } from 'react';
import entriesJson from './generated/entries.json';
import { SCREEN_MAP, type Functional } from './screenMap';
import { Icon } from '../shared/ui/Icon';
import { Link } from '../shared/ui/Link';

interface ManifestEntry { id: string; label: string; kind: 'html' | 'image'; viewport: 'desktop' | 'mobile'; group: string; asset?: string; title?: string }
export const MANIFEST = entriesJson as unknown as ManifestEntry[];
const loaders = import.meta.glob<{ default: ComponentType }>('./generated/screens/*.tsx');
const SCREENS: Record<string, ComponentType> = Object.fromEntries(Object.entries(loaders).map(([path, load]) => [path.replace('./generated/screens/', '').replace('.tsx', ''), lazy(load)]));
const FUNCTIONAL_LABEL: Record<Functional, string> = {
  FUNCTIONAL: 'Có màn chức năng', FUNCTIONAL_SUBSET: 'Có màn chức năng (một phần)', STATE_VARIANT: 'Trạng thái của màn chức năng',
  PREVIEW: 'Chỉ xem trước', DESIGN_REFERENCE: 'Bảng thiết kế tham chiếu', IMAGE_ASSET: 'Ảnh tài sản',
};
const routeHref = (route?: string) => (route && !route.includes(':') ? '#/' + route : undefined);

function PreviewFrame({ id, phone }: { id: string; phone: boolean }) {
  const Screen = SCREENS[id];
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<number>(0);
  const explain = (text: string) => { setToast(text); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setToast(null), 3200); };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const anchor = target.closest('a');
    if (anchor) {
      e.preventDefault();
      const href = anchor.getAttribute('href') ?? '';
      if (href.startsWith('#') && href.length > 1) { document.getElementById(href.slice(1))?.scrollIntoView({ behavior: 'smooth' }); return; }
      explain('Liên kết trong bản xem trước không điều hướng nghiệp vụ. Dùng danh mục thiết kế hoặc menu chính để mở màn chức năng.');
      return;
    }
    const button = target.closest('button, input[type=submit], input[type=button], [role=button]');
    if (button) { e.preventDefault(); explain('UI preview — chưa triển khai nghiệp vụ. Thao tác này không gửi dữ liệu và không tạo kết quả.'); }
  };
  const onSubmit = (e: FormEvent) => { e.preventDefault(); explain('UI preview — biểu mẫu không gửi dữ liệu.'); };
  if (!Screen) return <p className="p-8 text-error">Không tìm thấy màn {id}.</p>;
  const body = <Suspense fallback={<div className="p-10 text-on-surface-variant" role="status">Đang tải bản xem trước…</div>}><Screen /></Suspense>;
  return <>
    <div onClickCapture={onClick} onSubmitCapture={onSubmit} data-preview-id={id} className={phone ? 'mx-auto my-6 w-[390px] h-[844px] overflow-y-auto rounded-[28px] border-4 border-surface-container-highest shadow-2xl bg-surface [transform:translateZ(0)]' : 'relative overflow-x-auto'}>
      {body}
    </div>
    {toast && <div role="status" className="fixed left-1/2 -translate-x-1/2 bottom-20 z-[120] max-w-md rounded-lg border border-secondary/40 bg-surface-container-highest px-4 py-3 font-body-sm text-body-sm text-on-surface shadow-2xl">{toast}</div>}
  </>;
}

export function DesignPreviewPage({ id }: { id: string }) {
  const entry = MANIFEST.find((m) => m.id === id);
  const map = SCREEN_MAP[id];
  const [wide, setWide] = useState(() => window.innerWidth >= 640);
  useEffect(() => { const on = () => setWide(window.innerWidth >= 640); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on); }, []);
  useEffect(() => { document.title = `Xem trước · ${entry?.label ?? id} — NEXUS Living Vault`; }, [entry, id]);
  if (!entry) return <div className="dark min-h-screen bg-surface text-on-surface p-10 break-words"><p className="break-all">Không có mục thiết kế "{id}".</p><Link to="design-preview" className="text-primary">Về danh mục thiết kế</Link></div>;
  const index = MANIFEST.indexOf(entry);
  const prev = MANIFEST[index - 1], next = MANIFEST[index + 1];
  return <div className="dark bg-surface-container-lowest min-h-screen text-on-surface">
    {entry.kind === 'image'
      ? <div className="max-w-5xl mx-auto px-gutter-mobile md:px-gutter pt-10 pb-28"><p className="nx-eyebrow">Ảnh tài sản Stitch</p><h1 className="font-headline-md text-headline-md mt-2 mb-6">{entry.label}</h1><img src={entry.asset} alt={entry.label} className="w-full rounded-xl border border-outline-variant/40" /><p className="mt-4 font-body-sm text-body-sm text-on-surface-variant">{map?.note}</p></div>
      : <PreviewFrame id={id} phone={entry.viewport === 'mobile' && wide} />}
    <div className="fixed bottom-[76px] sm:bottom-3 left-1/2 -translate-x-1/2 z-[110] w-[calc(100%-24px)] max-w-3xl rounded-xl border border-secondary/40 bg-surface-container-highest/95 backdrop-blur px-3 py-1.5 sm:py-2 shadow-2xl flex items-center gap-x-3 gap-y-1 font-label-md text-label-md sm:flex-wrap" data-testid="preview-banner">
      <span className="flex items-center gap-1.5 text-secondary min-w-0"><Icon name="visibility" className="text-[18px] shrink-0" /><span className="truncate">UI preview<span className="hidden sm:inline"> — chưa triển khai nghiệp vụ</span><span className="sm:hidden"> · chưa triển khai</span></span></span>
      <span className="hidden sm:inline text-on-surface-variant truncate max-w-[16rem]" title={entry.label}>{entry.label}</span>
      <span className="hidden sm:inline text-outline">{map ? FUNCTIONAL_LABEL[map.functional] : ''}</span>
      <span className="flex-1" />
      {routeHref(map?.route) && <a className="text-primary hover:underline whitespace-nowrap" href={routeHref(map?.route)}><span className="sm:hidden">Mở</span><span className="hidden sm:inline">Mở màn chức năng</span></a>}
      {prev && <Link to={'design-preview/' + prev.id} className="p-1 text-on-surface-variant hover:text-primary" ariaLabel="Mục trước"><Icon name="chevron_left" /></Link>}
      <Link to="design-preview" className="text-on-surface-variant hover:text-primary whitespace-nowrap" ariaLabel="Danh mục thiết kế"><Icon name="grid_view" className="text-[18px] sm:hidden" /><span className="hidden sm:inline">Danh mục</span></Link>
      {next && <Link to={'design-preview/' + next.id} className="p-1 text-on-surface-variant hover:text-primary" ariaLabel="Mục sau"><Icon name="chevron_right" /></Link>}
    </div>
  </div>;
}

const GROUP_LABEL: Record<string, string> = { pub: 'Public', auth: 'Xác thực', acc: 'Tài khoản', buy: 'Người mua', ord: 'Đơn hàng', pay: 'Thanh toán', auc: 'Đấu giá', sauc: 'Đấu giá (Seller)', cat: 'Sản phẩm (Seller)', inv: 'Kho (Seller)', ful: 'Giao vận (Seller)', sel: 'Seller', adm: 'Admin', afi: 'Tài chính admin', sup: 'Support', case: 'Khiếu nại', ret: 'Trả hàng', ref: 'Hoàn tiền', rec: 'Nhận hàng', rep: 'Đánh giá', app: 'Kháng nghị', ops: 'Vận hành hạ tầng', fin: 'Tài chính Seller', pro: 'Khuyến mãi', rpt: 'Báo cáo', ds: 'Design system' };
export function DesignGalleryPage() {
  const [filter, setFilter] = useState<'all' | 'functional' | 'preview' | 'mobile'>('all');
  const [q, setQ] = useState('');
  const list = useMemo(() => MANIFEST.filter((m) => {
    const f = SCREEN_MAP[m.id]?.functional;
    if (filter === 'functional' && !(f === 'FUNCTIONAL' || f === 'FUNCTIONAL_SUBSET' || f === 'STATE_VARIANT')) return false;
    if (filter === 'preview' && f !== 'PREVIEW') return false;
    if (filter === 'mobile' && m.viewport !== 'mobile') return false;
    return !q || (m.label + ' ' + m.id).toLowerCase().includes(q.toLowerCase());
  }), [filter, q]);
  const counts = { html: MANIFEST.filter((m) => m.kind === 'html').length, image: MANIFEST.filter((m) => m.kind === 'image').length };
  useEffect(() => { document.title = 'Danh mục thiết kế Stitch — NEXUS Living Vault'; }, []);
  return <div className="dark bg-surface-container-lowest min-h-screen text-on-surface font-body-md text-body-md">
    <div className="max-w-[1240px] mx-auto px-gutter-mobile md:px-gutter py-10">
      <Link to="" className="inline-flex items-center gap-1 text-on-surface-variant hover:text-primary font-label-md text-label-md"><Icon name="arrow_back" className="text-[18px]" />Về sàn NEXUS</Link>
      <p className="nx-eyebrow mt-6">Bộ xuất Stitch · Living Vault</p>
      <h1 className="font-headline-xl text-headline-xl mt-2">Danh mục thiết kế ({MANIFEST.length} mục)</h1>
      <p className="mt-2 text-on-surface-variant max-w-3xl">{counts.html} màn HTML được chuyển thành component React (Tailwind build, không CDN/iframe) và {counts.image} ảnh tài sản. Mục “Chỉ xem trước” là giao diện giữ nguyên, chưa có nghiệp vụ/API; nút trong bản xem trước không thực hiện thao tác.</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {(['all', 'functional', 'preview', 'mobile'] as const).map((f) => <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f} className={`px-4 h-9 rounded-full font-label-md text-label-md border ${filter === f ? 'bg-primary text-on-primary border-primary' : 'border-outline-variant text-on-surface-variant hover:text-on-surface'}`}>{{ all: 'Tất cả', functional: 'Có màn chức năng', preview: 'Chỉ xem trước', mobile: 'Bản mobile' }[f]}</button>)}
        <input type="search" aria-label="Lọc theo tên" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Lọc theo tên hoặc mã thư mục" className="nx-input max-w-xs h-9 py-1" />
        <span className="font-label-md text-label-md text-outline">{list.length} mục</span>
      </div>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((m) => { const map = SCREEN_MAP[m.id]; return <li key={m.id} className="nx-card p-4 flex flex-col gap-2" data-entry={m.id}>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="nx-chip bg-surface-container-highest text-on-surface-variant">{GROUP_LABEL[m.group] ?? (m.kind === 'image' ? 'Ảnh' : 'Khác')}</span>
            {m.viewport === 'mobile' && <span className="nx-chip bg-secondary-container/40 text-secondary">Mobile</span>}
            <span className={`nx-chip ${map?.functional === 'PREVIEW' ? 'bg-surface-container-highest text-outline' : 'bg-tertiary/10 text-tertiary'}`}>{map ? FUNCTIONAL_LABEL[map.functional] : 'Chưa phân loại'}</span>
          </div>
          <p className="font-label-lg text-label-lg text-on-surface">{m.label}</p>
          <p className="font-body-sm text-body-sm text-on-surface-variant flex-1">{map?.note}</p>
          <p className="font-mono text-[11px] text-outline break-all">{m.id}</p>
          <div className="flex gap-3 pt-1">
            <Link to={'design-preview/' + m.id} className="text-primary font-label-md text-label-md hover:underline">Xem bản thiết kế</Link>
            {routeHref(map?.route) && <a href={routeHref(map?.route)} className="text-tertiary font-label-md text-label-md hover:underline">Màn chức năng</a>}
          </div>
        </li>; })}
      </ul>
    </div>
  </div>;
}
