import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auctionsQuery } from '../../auctions/api';
import { isOpen } from '../../auctions/model';
import { PublicReviewSection } from '../../reputation/components/PublicReviewSection';
import { homeProductsQuery, productQuery } from '../api';
import { ProductGallery } from '../components/product/ProductGallery';
import { PublicDossierPanel } from '../components/DossierPanel';
import { ProductSpecs } from '../components/product/ProductSpecs';
import { PurchasePanel } from '../components/product/PurchasePanel';
import { RelatedProducts } from '../components/product/RelatedProducts';
import { usePurchase } from '../hooks/useProductPurchase';
import { relatedProducts } from '../model';
import { rememberProduct, useRecentScope } from '../recentHistory';
import { QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';

export function ProductPage({ id }: { id: string }) {
  const product = useQuery(productQuery(id));
  const related = useQuery({ ...homeProductsQuery(''), enabled: !!product.data });
  const auctions = useQuery(auctionsQuery());
  const p = product.data;
  const recentScope = useRecentScope();
  const viewedId = product.isSuccess ? p?.id : undefined;
  useEffect(() => {
    if (recentScope && viewedId) rememberProduct(recentScope, viewedId);
  }, [recentScope, viewedId]);
  const purchase = usePurchase(id, p);
  const { available } = purchase;
  const live = (auctions.data ?? []).find((a) => a.product_id === id && isOpen(a));
  return <QueryState pending={product.isPending} error={product.error}>{p && <div className="max-w-[1240px] mx-auto px-gutter-mobile md:px-gutter py-space-lg flex flex-col gap-space-xl">
    <nav aria-label="Đường dẫn trang" className="font-label-md text-label-md text-on-surface-variant flex flex-wrap gap-1"><Link to="" className="hover:text-primary">Trang chủ</Link>/<Link to={'catalog?category=' + p.category_id} className="hover:text-primary">{p.category_name}</Link>/<Link to={'shops/' + p.seller_id} className="hover:text-primary">{p.seller_name}</Link>/<span className="text-on-surface font-medium [overflow-wrap:anywhere]">{p.title}</span></nav>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
      <ProductGallery p={p} available={available} />
      <PurchasePanel p={p} id={id} live={live} purchase={purchase} />
    </div>
    <ProductSpecs p={p} available={available} />
    <PublicDossierPanel area="products" id={id} />
    <PublicReviewSection key={id} target="products" id={id} />
    <RelatedProducts p={p} items={relatedProducts(related.data ?? [], p)} />
  </div>}</QueryState>;
}
