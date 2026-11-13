import { useQuery, useQueryClient } from '@tanstack/react-query';
import { categoriesQuery, catalogKeys, sellerProductsQuery } from '../api';
import { ProductEditorForm } from '../components/ProductEditorForm';
import { go } from '../../../shared/lib/navigation';
import { useRoute } from '../../../shared/lib/router';
import { Notice, QueryState } from '../../../shared/ui/Feedback';

export function ProductEditorPage({ id }: { id?: string }) {
  const client = useQueryClient();
  const { query } = useRoute();
  const products = useQuery(sellerProductsQuery(!!id));
  const categories = useQuery(categoriesQuery());
  const current = id ? products.data?.find((p) => p.id === id) : undefined;
  if (id && products.isPending) return <QueryState pending error={null}>{null}</QueryState>;
  if (id && !current) return <Notice tone="error" title="Không tìm thấy sản phẩm">Sản phẩm không thuộc tài khoản của bạn hoặc đã bị xóa khỏi danh sách.</Notice>;
  return <ProductEditorForm key={id ?? 'new'} current={current} mode={query.get('mode') === 'auction' ? 'auction' : 'sale'} categories={categories.data ?? []} onSaved={async (p) => {
    await Promise.all([catalogKeys.sellerProducts, catalogKeys.lists, catalogKeys.product(p.id)].map((queryKey) => client.invalidateQueries({ queryKey })));
    // a new product goes back to the list with a notice (the list is where the next step is); an edit stays on its page
    go(id ? 'seller/products/' + p.id + '/edit?saved=1' : 'seller/products?saved=' + p.id);
  }} />;
}
