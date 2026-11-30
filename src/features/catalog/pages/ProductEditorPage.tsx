import { useQuery, useQueryClient } from '@tanstack/react-query';
import { categoriesQuery, catalogKeys, sellerProductsQuery } from '../api';
import { ProductEditorForm } from '../components/ProductEditorForm';
import { DossierEditor } from '../components/DossierEditor';
import { supportsDossier } from '../dossier';
import { go } from '../../../shared/lib/navigation';
import { useRoute } from '../../../shared/lib/router';
import { Notice, QueryState } from '../../../shared/ui/Feedback';

export function ProductEditorPage({ id }: { id?: string }) {
  const client = useQueryClient();
  const { query } = useRoute();
  const products = useQuery(sellerProductsQuery(!!id));
  const categories = useQuery(categoriesQuery());
  const current = id ? products.data?.find((p) => p.id === id) : undefined;
  if (categories.isPending || categories.error) return <QueryState pending={categories.isPending} error={categories.error}>{null}</QueryState>;
  if (id && products.isPending) return <QueryState pending error={null}>{null}</QueryState>;
  if (id && !current) return <Notice tone="error" title="Không tìm thấy sản phẩm">Sản phẩm không thuộc tài khoản của bạn hoặc đã bị xóa khỏi danh sách.</Notice>;
  const categoryCode = (category: string | undefined) => categories.data?.find(item => item.id === category)?.code;
  const selectedCode = categoryCode(current?.category_id);
  return <>
    <ProductEditorForm key={id ?? 'new'} current={current} mode={query.get('mode') === 'auction' ? 'auction' : 'sale'} categories={categories.data ?? []} onSaved={async (p) => {
      await Promise.all([catalogKeys.sellerProducts, catalogKeys.lists, catalogKeys.product(p.id)].map((queryKey) => client.invalidateQueries({ queryKey })));
      const edit = 'seller/products/' + p.id + '/edit';
      if (id) go(edit + '?saved=1');
      else if (supportsDossier(categoryCode(p.category_id))) go(edit + '?dossier=1');
      else go('seller/products?saved=' + p.id);
    }} />
    {id && current && supportsDossier(selectedCode) && <DossierEditor key={id} id={id} camera={selectedCode === 'CAMERAS'}
      published={current.status === 'ACTIVE' && current.moderation_status === 'APPROVED'} focus={query.get('dossier') === '1'} />}
  </>;
}
