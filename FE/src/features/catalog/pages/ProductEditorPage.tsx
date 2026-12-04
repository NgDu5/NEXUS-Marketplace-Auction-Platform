import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { categoriesQuery, catalogKeys, sellerProductsQuery } from '../api';
import type { Product } from '../types';
import { ProductEditorForm } from '../components/ProductEditorForm';
import { DossierEditor } from '../components/DossierEditor';
import { supportsDossier } from '../dossier';
import { useModalDialog } from '../../../shared/hooks/useDialog';
import { go } from '../../../shared/lib/navigation';
import { useRoute } from '../../../shared/lib/router';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

const REDIRECT_SECONDS = 5;

function SaveSuccessDialog({
  product,
  onReturnNow,
  onCancelReturn,
}: {
  product: Product | null;
  onReturnNow: () => void;
  onCancelReturn: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnBtnRef = useRef<HTMLButtonElement>(null);

  useModalDialog(!!product, onCancelReturn, dialogRef, undefined, returnBtnRef);

  useEffect(() => {
    if (!product) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [product]);

  useEffect(() => {
    if (product && secondsLeft === 0) {
      onReturnNow();
    }
  }, [product, secondsLeft, onReturnNow]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancelReturn();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-save-success-title"
        tabIndex={-1}
        data-testid="save-success-dialog"
        className="w-full max-w-md rounded-2xl border border-[#D4B483]/35 bg-[#141A17]/95 p-6 text-center shadow-[0_24px_64px_rgba(0,0,0,0.75)] backdrop-blur-xl focus:outline-none"
      >
        <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-tertiary/35 bg-tertiary/15 text-tertiary">
          <Icon name="check_circle" className="text-[32px]" />
        </div>
        <h2
          id="product-save-success-title"
          className="mt-4 font-serif text-2xl font-bold italic text-[#D4B483] tracking-[-0.015em]"
        >
          Lưu thành công
        </h2>
        <p aria-live="polite" className="mt-2 font-body-sm text-body-sm text-on-surface-variant">
          Tự động trở về Danh mục sản phẩm sau{' '}
          <strong className="tabular-nums text-[#F4F5F1]">{secondsLeft}</strong> giây…
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onCancelReturn}
            className="nx-btn-secondary h-10 px-5"
          >
            Hủy trở về
          </button>
          <button
            ref={returnBtnRef}
            type="button"
            onClick={onReturnNow}
            className="nx-btn h-10 px-5"
          >
            Trở về ngay
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProductEditorPage({ id }: { id?: string }) {
  const client = useQueryClient();
  const { query } = useRoute();
  const products = useQuery(sellerProductsQuery(!!id));
  const categories = useQuery(categoriesQuery());
  const current = id ? products.data?.find((p) => p.id === id) : undefined;
  const [savedProduct, setSavedProduct] = useState<Product | null>(null);

  const returnToProducts = useCallback(() => {
    if (!savedProduct) return;
    const targetId = savedProduct.id;
    setSavedProduct(null);
    go('seller/products?saved=' + targetId);
  }, [savedProduct]);

  const cancelReturn = useCallback(() => {
    if (!savedProduct) return;
    const targetId = savedProduct.id;
    setSavedProduct(null);
    if (!id) {
      go('seller/products/' + targetId + '/edit');
    }
  }, [savedProduct, id]);

  if (categories.isPending || categories.error) return <QueryState pending={categories.isPending} error={categories.error}>{null}</QueryState>;
  if (id && products.isPending) return <QueryState pending error={null}>{null}</QueryState>;
  if (id && !current) return <Notice tone="error" title="Không tìm thấy sản phẩm">Sản phẩm không thuộc tài khoản của bạn hoặc đã bị xóa khỏi danh sách.</Notice>;
  const categoryCode = (category: string | undefined) => categories.data?.find(item => item.id === category)?.code;
  const selectedCode = categoryCode(current?.category_id);

  return <>
    <ProductEditorForm key={id ?? 'new'} current={current} mode={query.get('mode') === 'auction' ? 'auction' : 'sale'} categories={categories.data ?? []} onSaved={async (p) => {
      client.setQueryData<Product[]>(catalogKeys.sellerProducts, (prev) => (prev ? [p, ...prev.filter((x) => x.id !== p.id)] : [p]));
      await Promise.all([catalogKeys.sellerProducts, catalogKeys.lists, catalogKeys.product(p.id)].map((queryKey) => client.invalidateQueries({ queryKey })));
      setSavedProduct(p);
    }} />
    {id && current && supportsDossier(selectedCode) && <DossierEditor key={id} id={id} camera={selectedCode === 'CAMERAS'}
      published={current.status === 'ACTIVE' && current.moderation_status === 'APPROVED'} focus={query.get('dossier') === '1'} />}
    <SaveSuccessDialog
      key={savedProduct?.id ?? 'closed'}
      product={savedProduct}
      onReturnNow={returnToProducts}
      onCancelReturn={cancelReturn}
    />
  </>;
}
