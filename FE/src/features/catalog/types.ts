export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
export type ProductCondition = 'NEW' | 'USED';
export type ModerationStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type SaleType = 'DIRECT_SALE' | 'AUCTION_ONLY';

export interface AttributeField { key: string; label: string; type: 'text' | 'number' | 'select'; required: boolean; options: string[] }
export interface Category { id: string; code: string; name: string; attribute_schema?: AttributeField[] }

export interface Product {
  id: string; seller_id: string; category_id: string; sku_code: string; title: string; description: string; condition: ProductCondition;
  price_amount: string; main_image_ref: string; fixed_sale_enabled: boolean; auction_enabled: boolean; status: ProductStatus;
  version: number;
  available_quantity: number;
  category_name: string; seller_name: string;
  moderation_status: ModerationStatus; moderation_reason: string | null; sale_mode: 'FIXED_PRICE' | 'AUCTION' | 'BOTH';
  sale_type?: SaleType;
  ever_stocked?: boolean;
  estimated_value?: string | null; estimate_basis?: string | null; attributes?: Record<string, string>; documents?: string[]; gallery?: string[];
}

export interface ProductBody {
  gallery?: string[];
  categoryId: string; title: string; description: string; condition?: ProductCondition; price?: string; image: string; status: ProductStatus; saleMode: 'FIXED_PRICE' | 'AUCTION'; version?: number; initialQuantity?: number; estimatedValue?: string; estimateBasis?: string; attributes?: Record<string, string>; documents?: string[];
}

export type ProductSort = 'newest' | 'price_asc' | 'price_desc';

export interface Shop { id: string; name: string; seller_name: string; member_since: string; product_count: number; in_stock_count: number }

export interface ModerationRow {
  category_code?: string;
  id: string; seller_id: string; seller_name: string; category_name: string; sku_code: string; title: string; description: string; condition: ProductCondition; price_amount: string;
  main_image_ref: string; moderation_status: ModerationStatus; moderation_reason: string | null; submitted_at: string | null; moderated_at: string | null; sale_mode: string;
  estimated_value?: string | null; estimate_basis?: string | null; attributes?: Record<string, string>; documents?: string[]; gallery?: string[];
}
export interface AdminCategory { id: string; code: string; name: string; status: 'ACTIVE' | 'INACTIVE'; version: number; product_count: number }
export interface UploadedImage { id: string; url: string; content_type: string; size_bytes: number }
