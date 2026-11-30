import { Pager } from '../../../shared/ui/Pager';

export function ReviewPager({ page, hasNext, onChange }: { page: number; hasNext: boolean; onChange: (page: number) => void }) {
  if (page === 0 && !hasNext) return null;
  return <Pager label="Phân trang đánh giá" className="justify-center" page={page} hasNext={hasNext} onPage={onChange} />;
}
