import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { publicReviewQuery, REVIEW_PAGE_SIZE } from '../reviewsApi';
import { ReviewCard } from './ReviewCard';
import { ReviewPager } from './ReviewPager';

const titleOf = (target: 'products' | 'shops') => target === 'products' ? 'Đánh giá sản phẩm' : 'Đánh giá cửa hàng';
const headingId = (target: 'products' | 'shops', id: string) => 'reviews-' + target + '-' + id;
const score = (feed: { average: number; count: number }) =>
  feed.average.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  + '/5 sao · ' + feed.count.toLocaleString('vi-VN') + ' lượt đánh giá';

export function ReviewSummaryButton({ target, id }: { target: 'products' | 'shops'; id: string }) {
  const { data } = useQuery(publicReviewQuery(target, id, 0));
  if (!data?.count) return null;
  return <button type="button" className="inline-flex items-center gap-1.5 text-left min-h-10 text-primary hover:underline font-label-md text-label-md" onClick={() => {
    document.getElementById(headingId(target, id))?.focus();
  }}>
    <Icon name="star" className="text-[18px]" />
    {score(data)}
  </button>;
}

export function PublicReviewSection({ target, id }: { target: 'products' | 'shops'; id: string }) {
  const [page, setPage] = useState(0);
  const result = useQuery(publicReviewQuery(target, id, page));
  const feed = result.data;
  const heading = headingId(target, id);
  return <section className="rounded-xl bg-surface-container-low p-4 sm:p-6 space-y-4" aria-labelledby={heading}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 id={heading} tabIndex={-1} className="font-headline-md text-headline-md scroll-mt-36">{titleOf(target)}</h2>
      {!!feed?.count && <p className="flex flex-wrap items-center gap-1.5 font-label-md text-label-md">
        <Icon name="star" className="text-primary text-[20px]" />
        {score(feed)}
      </p>}
    </div>
    <QueryState pending={result.isPending} error={result.error} empty={!feed?.reviews?.length}
      emptyText={page ? 'Trang này hiện chưa có đánh giá.' : 'Chưa có đánh giá từ người mua.'}>
      <ul className="divide-y divide-outline-variant">
        {feed?.reviews?.map((review) => <li key={review.id} className="py-3"><ReviewCard review={review} /></li>)}
      </ul>
    </QueryState>
    <ReviewPager page={page} hasNext={(page + 1) * REVIEW_PAGE_SIZE < (feed?.count ?? 0)} onChange={setPage} />
  </section>;
}
