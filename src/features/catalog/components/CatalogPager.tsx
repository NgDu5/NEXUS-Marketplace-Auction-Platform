import { Pager } from '../../../shared/ui/Pager';

/** Numbered pages for the product lists; `total` is the number of products matching the filters, when known. */
export function CatalogPager({ page, count, pageSize, total, onPage }: { page: number; count: number; pageSize: number; total?: number; onPage: (page: number) => void }) {
  const pages = total == null ? undefined : Math.max(1, Math.ceil(total / pageSize));
  return <Pager className="pt-2" page={page} total={pages} hasNext={count >= pageSize} onPage={onPage} />;
}
