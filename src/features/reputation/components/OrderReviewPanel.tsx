import { useId, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import type { OrderDetail } from '../../orders/types';
import { time } from '../../../shared/lib/format';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';
import { editReview, moderationKey, orderReviewsQuery, publicReviewKey, replyToReview, submitReview } from '../reviewsApi';
import type { OrderReview } from '../reviewsApi';
import { ReviewCard } from './ReviewCard';

type Mode = 'create' | 'edit' | 'reply';
type Change = { mode: 'create' | 'edit'; rating: number; comment: string } | { mode: 'reply'; reply: string };

export function OrderReviewPanel({ order, buyer }: { order: OrderDetail; buyer: boolean }) {
  const { me } = useSession();
  const options = orderReviewsQuery(order.id, me?.id);
  const query = useQuery(options);
  const data = query.data;
  const byProduct = new Map(data?.reviews?.map((row) => [row.product_id, row]));
  return <section className="rounded-xl bg-surface-container-low p-4 sm:p-6 space-y-4" aria-label="Đánh giá đơn hàng">
    <h2 className="font-headline-sm text-headline-sm">Đánh giá đơn hàng</h2>
    <QueryState pending={query.isPending} error={query.error}>
      {buyer && data?.review_until && <p className="font-body-sm text-body-sm text-on-surface-variant">
        {data.can_review ? 'Hạn gửi đánh giá mới: ' + time(data.review_until) : 'Đã hết hạn gửi đánh giá mới.'}
      </p>}
      {data && !data.can_review && !byProduct.size && <p className="font-body-sm text-body-sm text-on-surface-variant">Đơn hàng chưa có đánh giá.</p>}
      {data && <div className="space-y-3">
        <ReviewTarget title="Cửa hàng" row={byProduct.get(null)} canCreate={data.can_review} order={order} product={null} />
        {order.items.map((item) => <ReviewTarget key={item.id} title={item.product_title_snapshot}
          row={byProduct.get(item.product_id)} canCreate={data.can_review} order={order} product={item.product_id} />)}
      </div>}
    </QueryState>
  </section>;
}

function ReviewTarget({ title, row, canCreate, order, product }: {
  title: string; row?: OrderReview; canCreate: boolean; order: OrderDetail; product: string | null;
}) {
  const { me } = useSession();
  const client = useQueryClient();
  const [mode, setMode] = useState<Mode | null>(null);
  const key = orderReviewsQuery(order.id, me?.id).queryKey;
  const mutation = useMutation({
    mutationFn: (change: Change) => {
      if (change.mode === 'create')
        return submitReview(order.id, product, { rating: change.rating, comment: change.comment });
      if (!row) throw new Error('Không tìm thấy đánh giá để cập nhật.');
      if (change.mode === 'reply') return replyToReview(order.id, row.review.id, change.reply);
      return editReview(order.id, row.review.id, { rating: change.rating, comment: change.comment });
    },
    onSuccess: (updated) => {
      client.setQueryData(key, updated);
      void client.invalidateQueries({ queryKey: key });
      void client.invalidateQueries({ queryKey: product ? publicReviewKey('products', product) : publicReviewKey('shops', order.seller_id) });
      void client.invalidateQueries({ queryKey: moderationKey });
      setMode(null);
    },
    onError: () => { void client.invalidateQueries({ queryKey: key }); },
  });
  if (!row && !canCreate) return null;
  const permitted = mode === 'create' ? !row && canCreate : mode === 'edit' ? row?.editable : row?.reply_allowed;
  return <article aria-label={title} className="rounded-lg bg-surface-container p-4 space-y-3">
    <h3 className="font-label-lg text-label-lg break-words">{title}</h3>
    {row?.hidden && <p className="font-body-sm text-body-sm text-on-surface-variant">Đánh giá đã bị ẩn trên trang công khai.</p>}
    {row && <ReviewCard review={row.review} />}
    <ErrorMessage error={mutation.error} />
    {mode && permitted
      ? <ReviewForm mode={mode} row={row} busy={mutation.isPending} onSave={(change) => mutation.mutate(change)} onCancel={() => setMode(null)} />
      : <div className="flex flex-wrap gap-2">
        {!row && canCreate && <button type="button" className="nx-btn-secondary" onClick={() => setMode('create')}>Viết đánh giá</button>}
        {row?.editable && <button type="button" className="nx-btn-secondary" onClick={() => setMode('edit')}>Sửa đánh giá</button>}
        {row?.reply_allowed && <button type="button" className="nx-btn-secondary" onClick={() => setMode('reply')}>Phản hồi đánh giá</button>}
      </div>}
  </article>;
}

function ReviewForm({ mode, row, busy, onSave, onCancel }: {
  mode: Mode; row?: OrderReview; busy: boolean; onSave: (change: Change) => void; onCancel: () => void;
}) {
  const field = useId();
  const [rating, setRating] = useState(row?.review.rating ?? 0);
  const [body, setBody] = useState(mode === 'edit' ? row?.review.comment ?? '' : '');
  const reply = mode === 'reply';
  return <form onSubmit={(event) => {
    event.preventDefault();
    if (busy || (reply ? !body.trim() : rating < 1)) return;
    onSave(reply ? { mode, reply: body.trim() } : { mode, rating, comment: body.trim() });
  }} className="space-y-3">
    {!reply && <fieldset disabled={busy} className="space-y-2">
      <legend className="font-label-md text-label-md">Điểm đánh giá</legend>
      <div className="flex flex-wrap gap-2">
        {[1, 2, 3, 4, 5].map((value) => <label key={value}
          className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant px-2 min-h-10 font-body-sm text-body-sm cursor-pointer">
          <input type="radio" name={field + '-rating'} value={value} checked={rating === value}
            onChange={() => setRating(value)} required className="accent-primary" />
          {value} sao
        </label>)}
      </div>
    </fieldset>}
    <div className="space-y-1">
      <label htmlFor={field} className="block font-label-md text-label-md">{reply ? 'Phản hồi công khai' : 'Nhận xét công khai (không bắt buộc)'}</label>
      <textarea id={field} className="nx-input w-full min-h-24" value={body} maxLength={1000} required={reply}
        onChange={(event) => setBody(event.target.value)} disabled={busy} />
    </div>
    <div className="flex flex-wrap gap-2">
      <button type="submit" className="nx-btn" disabled={busy || (reply ? !body.trim() : rating < 1)}>
        {busy ? 'Đang gửi…' : reply ? 'Gửi phản hồi' : mode === 'edit' ? 'Lưu thay đổi' : 'Gửi đánh giá'}
      </button>
      <button type="button" className="nx-btn-secondary" disabled={busy} onClick={onCancel}>Hủy</button>
    </div>
  </form>;
}
