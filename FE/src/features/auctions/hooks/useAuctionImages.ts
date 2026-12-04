import { useQuery } from '@tanstack/react-query';
import { productQuery } from '../../catalog/api';

/**
 * Collects the cover snapshot frozen on the auction plus any extra gallery angles
 * from the public product record when the cover still matches.
 */
export function useAuctionImages(productId: string, cover: string): readonly string[] {
  const product = useQuery({ ...productQuery(productId), enabled: !!productId, retry: false });
  const others = product.data?.main_image_ref === cover ? product.data.gallery ?? [] : [];
  return [cover, ...others];
}
