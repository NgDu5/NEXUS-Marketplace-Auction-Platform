import type { PublicReview } from '../reviewsApi';
import { Icon } from '../../../shared/ui/Icon';

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeZone: 'Asia/Ho_Chi_Minh' });

export function ReviewCard({ review }: { review: PublicReview }) {
  return <div className="space-y-2 min-w-0">
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <strong className="font-label-md text-label-md">{review.reviewer}</strong>
      <span className="font-label-sm text-label-sm text-tertiary">Đã mua hàng</span>
      <span className="flex items-center gap-1 font-label-md text-label-md text-primary">
        <Icon name="star" className="text-[18px]" />{review.rating}/5 sao
      </span>
      <time dateTime={review.created_at} className="font-body-sm text-body-sm text-on-surface-variant">{dateFormat.format(new Date(review.created_at))}</time>
      {review.edited_at && <span className="font-label-sm text-label-sm text-on-surface-variant">Đã sửa</span>}
    </div>
    {review.comment && <p className="font-body-md text-body-md whitespace-pre-wrap [overflow-wrap:anywhere]">{review.comment}</p>}
    {review.seller_reply && <div className="border-l border-outline-variant pl-3 py-1 space-y-1">
      <p className="font-label-md text-label-md text-on-surface-variant">Phản hồi của người bán</p>
      <p className="font-body-sm text-body-sm whitespace-pre-wrap [overflow-wrap:anywhere]">{review.seller_reply}</p>
    </div>}
  </div>;
}
