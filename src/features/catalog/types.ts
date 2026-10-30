export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
export type ProductCondition = 'NEW' | 'USED';
export type ModerationStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Category { id: string; code: string; name: string }

export interface Product {
  id: string; seller_id: string; category_id: string; sku_code: string; title: string; description: string; condition: ProductCondition;
  price_amount: string; main_image_ref: string; fixed_sale_enabled: boolean; auction_enabled: boolean; status: ProductStatus;
  version: number;
  available_quantity: number;
  category_name: string; seller_name: string;
  moderation_status: ModerationStatus; moderation_reason: string | null; sale_mode: 'FIXED_PRICE' | 'AUCTION' | 'BOTH';
  ever_stocked?: boolean;
}

export interface ProductBody {
  categoryId: string; title: string; description: string; condition: ProductCondition; price: string; image: string; status: ProductStatus; saleMode: 'FIXED_PRICE' | 'AUCTION'; version?: number; initialQuantity?: number;
}

export type ProductSort = 'newest' | 'price_asc' | 'price_desc';

export interface ModerationRow {
  id: string; seller_id: string; seller_name: string; category_name: string; sku_code: string; title: string; description: string; condition: ProductCondition; price_amount: string;
  main_image_ref: string; moderation_status: ModerationStatus; moderation_reason: string | null; submitted_at: string | null; moderated_at: string | null; sale_mode: string;
}
export interface AdminCategory { id: string; code: string; name: string; status: 'ACTIVE' | 'INACTIVE'; version: number; product_count: number }
export interface UploadedImage { id: string; url: string; content_type: string; size_bytes: number }
