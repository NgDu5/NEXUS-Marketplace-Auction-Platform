import { useQuery } from '@tanstack/react-query';
import { useRoute } from '../../../shared/lib/router';
import { useSession } from '../../identity/hooks/useSession';
import { auctionCandidatesQuery, auctionEventsQuery, sellerAuctionsQuery, sellerQuotaQuery } from '../api';
import { CreateRecoveryCard } from '../components/CreateRecoveryCard';
import { EditorActions } from '../components/EditorActions';
import { EditorAside } from '../components/EditorAside';
import { EditorParamsSection } from '../components/EditorParamsSection';
import { EditorProductSection } from '../components/EditorProductSection';
import { useAuctionEditor } from '../hooks/useAuctionEditor';
import { isPast } from '../model';
import type { AuctionCandidate, AuctionEvent, EventQuota, SellerAuction } from '../types';
import { go } from '../../../shared/lib/navigation';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { SellerHeader } from '../../../shared/ui/SellerHeader';
import { programQuery } from '../../program/api';
import { sellerProductsQuery } from '../../catalog/api';
import { AuctionGuideHint } from '../components/AuctionGuideHint';

export function AuctionEditorPage({ id }: { id?: string }) {
  const { query } = useRoute();
  const candidates = useQuery(auctionCandidatesQuery());
  const events = useQuery(auctionEventsQuery(5000));
  const quota = useQuery(sellerQuotaQuery());
  const auctions = useQuery(sellerAuctionsQuery({ enabled: !!id }));
  const draft = id ? auctions.data?.find((a) => a.id === id) : undefined;
  if (id && auctions.isPending) return <QueryState pending error={null}>{null}</QueryState>;
  if (id && !draft) return <Notice tone="error" title="Không tìm thấy nháp">Phiên không thuộc tài khoản của bạn.</Notice>;
  if (id && draft && draft.status !== 'DRAFT') return <Notice tone="info" title="Phiên đã lên lịch">Phiên đã lên lịch nên không thể chỉnh sửa. <Link to={'auctions/' + id} className="text-primary hover:underline">Mở phòng đấu giá</Link></Notice>;
  return (
    <EditorForm
      key={id ?? 'new'}
      id={id}
      draft={draft}
      candidates={candidates}
      initialProduct={query.get('product') ?? ''}
      initialStartingPrice={query.get('startingPrice') ?? ''}
      initialIncrement={query.get('increment') ?? ''}
      events={events.data ?? []}
      quota={quota.data ?? []}
    />
  );
}

function EditorForm({
  id,
  draft,
  candidates,
  initialProduct,
  initialStartingPrice,
  initialIncrement,
  events,
  quota,
}: {
  id?: string;
  draft?: SellerAuction;
  candidates: { data?: AuctionCandidate[]; isPending: boolean; error: Error | null };
  initialProduct: string;
  initialStartingPrice?: string;
  initialIncrement?: string;
  events: AuctionEvent[];
  quota: EventQuota[];
}) {
  const { me } = useSession();
  const sellerProducts = useQuery(sellerProductsQuery());
  const editor = useAuctionEditor({
    userId: me?.id,
    draft,
    candidates: candidates.data ?? [],
    initialProduct,
    initialStartingPrice,
    initialIncrement,
    events,
    quota,
    sellerProducts: sellerProducts.data,
  });
  const { productId, setProductId, product, busy, error } = editor;
  const maxRelist = useQuery(programQuery()).data?.limits?.max_auto_relist;
  return <>
    <SellerHeader crumb={id ? 'Sửa phiên nháp' : 'Khởi tạo phiên'} title={id ? 'Sửa nháp phiên đấu giá' : 'Thiết lập & khởi tạo phiên đấu giá độc bản'} titleAside={<AuctionGuideHint />} />
    {!id && <CreateRecoveryCard onDone={(r) => go(r.status === 'DRAFT' ? 'seller/auctions' : 'auctions/' + r.id)} />}
    {id && draft && isPast(draft.ends_at) && <Notice tone="warn" className="mb-6" title="Phiên chung của nháp đã hết giờ nhận sản phẩm">Chọn một phiên chung khác rồi lưu/lên lịch. Máy chủ từ chối lên lịch vào phiên đã hết giờ.</Notice>}
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-8 flex flex-col gap-6">
        <EditorProductSection id={id} candidates={candidates.data ?? []} productId={productId} setProductId={setProductId} product={product} pending={candidates.isPending} error={candidates.error} />
        <EditorParamsSection maxRelist={maxRelist} estimatedValue={product?.estimated_value ?? null} events={events} quota={quota} eventId={editor.eventId} setEventId={editor.setEventId} price={editor.price} setPrice={editor.setPrice} inc={editor.inc} setInc={editor.setInc} reserve={editor.reserve} setReserve={editor.setReserve} buyNow={editor.buyNowPrice} setBuyNow={editor.setBuyNowPrice} autoRelist={editor.autoRelist} setAutoRelist={editor.setAutoRelist} />
        <EditorActions draft={draft} productId={productId} busy={busy} error={error} onSave={(schedule) => void editor.submit(schedule, id)} />
      </div>
      <aside className="xl:col-span-4 flex flex-col gap-6">
        <EditorAside product={product} price={editor.price} inc={editor.inc} event={events.find((e) => e.id === editor.eventId)} />
      </aside>
    </div>
  </>;
}
