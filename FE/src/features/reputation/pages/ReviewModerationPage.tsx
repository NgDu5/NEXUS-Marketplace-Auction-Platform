import { useId, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { OpsHeader } from '../../../shared/ui/OpsHeader';
import { time } from '../../../shared/lib/format';
import { ReviewCard } from '../components/ReviewCard';
import { ReviewPager } from '../components/ReviewPager';
import { hideReview, moderationKey, moderationQuery } from '../reviewsApi';
import type { ModerationReview } from '../reviewsApi';

export function ReviewModerationPage() {
  const [input, setInput] = useState('');
  const [q, setQ] = useState('');
  const [hidden, setHidden] = useState(false);
  const [page, setPage] = useState(0);
  const query = useQuery(moderationQuery(q, hidden, page));
  const rows = query.data?.reviews ?? [];
  return <div className="space-y-5">
    <OpsHeader title="Kiểm duyệt đánh giá" />
    <div className="flex flex-wrap items-end justify-between gap-3">
      <form className="flex flex-wrap gap-2 items-end" role="search" onSubmit={(event) => {
        event.preventDefault();
        setQ(input.trim());
        setPage(0);
      }}>
        <label className="font-label-md text-label-md flex flex-col gap-1">
          Tìm theo mã đơn hàng
          <input type="search" value={input} maxLength={80} className="nx-input min-h-10" onChange={(event) => setInput(event.target.value)} />
        </label>
        <button type="submit" className="nx-btn-secondary">Tìm kiếm</button>
      </form>
      <div className="flex flex-wrap gap-2" aria-label="Trạng thái đánh giá">
        {[false, true].map((value) => <button key={String(value)} type="button" aria-pressed={hidden === value}
          className={hidden === value ? 'nx-btn' : 'nx-btn-secondary'} onClick={() => { setHidden(value); setPage(0); }}>
          {value ? 'Đã ẩn' : 'Đang hiển thị'}
        </button>)}
      </div>
    </div>
    <QueryState pending={query.isPending} error={query.error} empty={!rows.length} emptyText="Không có đánh giá phù hợp.">
      <ul className="space-y-4">
        {rows.map((item) => <li key={item.review.id}><ModerationCard item={item} /></li>)}
      </ul>
    </QueryState>
    <ReviewPager page={page} hasNext={!!query.data?.has_next} onChange={setPage} />
  </div>;
}

function ModerationCard({ item }: { item: ModerationReview }) {
  const field = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => hideReview(item.review.id, reason.trim()),
    onSuccess: () => {
      setOpen(false);
      void client.invalidateQueries({ queryKey: moderationKey });
      void client.invalidateQueries({ queryKey: ['public-reviews'] });
      void client.invalidateQueries({ queryKey: ['order-reviews'] });
    },
  });
  return <article className="rounded-xl bg-surface-container-low p-4 sm:p-5 space-y-3">
    <div className="flex flex-wrap justify-between gap-2">
      <div className="min-w-0">
        <h2 className="font-label-lg text-label-lg break-words">{item.product_title ?? 'Đánh giá cửa hàng'}</h2>
        <p className="font-body-sm text-body-sm text-on-surface-variant break-words">{item.shop_name}</p>
      </div>
      <Link to={'operations/orders/' + item.order_id} className="text-primary font-label-md text-label-md break-words hover:underline">{item.order_number}</Link>
    </div>
    <ReviewCard review={item.review} />
    {item.hidden_at
      ? <p className="font-body-sm text-body-sm text-on-surface-variant [overflow-wrap:anywhere]">
        Đã ẩn lúc {time(item.hidden_at)}. Lý do: {item.hidden_reason}
      </p>
      : <div className="space-y-2">
        <ErrorMessage error={mutation.error} />
        {!open && <button type="button" className="nx-btn-secondary" disabled={mutation.isSuccess} onClick={() => setOpen(true)}>Ẩn đánh giá</button>}
        {open && <form className="space-y-2" onSubmit={(event) => {
          event.preventDefault();
          if (reason.trim() && !mutation.isPending) mutation.mutate();
        }}>
          <label htmlFor={field} className="block font-label-md text-label-md">Lý do ẩn đánh giá</label>
          <textarea id={field} value={reason} onChange={(event) => setReason(event.target.value)}
            className="nx-input w-full min-h-20" maxLength={300} required disabled={mutation.isPending} />
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="nx-btn-danger" disabled={!reason.trim() || mutation.isPending}>Xác nhận ẩn</button>
            <button type="button" className="nx-btn-secondary" disabled={mutation.isPending} onClick={() => setOpen(false)}>Hủy</button>
          </div>
        </form>}
      </div>}
  </article>;
}
