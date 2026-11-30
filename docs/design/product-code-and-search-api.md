# API design: Product codes, document photos and catalogue search

Contract of the endpoints this user story adds. Generated from the OpenAPI description of the running backend (`docs/api/openapi.json`); the values below are placeholders that show the shape.

Errors are returned as `application/problem+json` with a `code` and a Vietnamese `detail`. Money is a string of whole VND. Writes that can be repeated take an `Idempotency-Key` header.

## GET `/api/v1/products/count`

Group: Danh mục và sản phẩm

| Parameter | In | Required |
| --- | --- | --- |
| q | query | no |
| category | query | no |
| minPrice | query | no |
| maxPrice | query | no |
| inStock | query | no |
| seller | query | no |
| maker | query | no |
| period | query | no |

Response 200:

```json
{
  "key": 1
}
```

## GET `/api/v1/products/recently-viewed`

Group: Danh mục và sản phẩm

| Parameter | In | Required |
| --- | --- | --- |
| ids | query | yes |

Response 200:

```json
[
  {
    "id": "00000000-0000-0000-0000-000000000000",
    "seller_id": "00000000-0000-0000-0000-000000000000",
    "category_id": "00000000-0000-0000-0000-000000000000",
    "sku_code": "string",
    "title": "string",
    "description": "string",
    "condition": "string",
    "price_amount": "string",
    "main_image_ref": "string",
    "fixed_sale_enabled": true,
    "auction_enabled": true,
    "status": "string",
    "version": 1,
    "available_quantity": 1,
    "category_name": "string",
    "seller_name": "string",
    "moderation_status": "string",
    "moderation_reason": "string",
    "sale_mode": "string",
    "ever_stocked": true,
    "estimated_value": "string",
    "estimate_basis": "string",
    "attributes": {
      "key": "string"
    },
    "documents": [
      "string"
    ],
    "gallery": [
      "string"
    ]
  }
]
```

## GET `/api/v1/shop-follows`

Group: Danh mục và sản phẩm

Response 200:

```json
[
  {
    "id": "00000000-0000-0000-0000-000000000000",
    "name": "string",
    "seller_name": "string",
    "member_since": "2026-11-30T10:00:00Z",
    "product_count": 1,
    "in_stock_count": 1
  }
]
```

## DELETE `/api/v1/shop-follows/{seller}`

Group: Danh mục và sản phẩm

| Parameter | In | Required |
| --- | --- | --- |
| seller | path | yes |

Response 200:

```json
[
  {
    "id": "00000000-0000-0000-0000-000000000000",
    "name": "string",
    "seller_name": "string",
    "member_since": "2026-11-30T10:00:00Z",
    "product_count": 1,
    "in_stock_count": 1
  }
]
```

## PUT `/api/v1/shop-follows/{seller}`

Group: Danh mục và sản phẩm

| Parameter | In | Required |
| --- | --- | --- |
| seller | path | yes |

Response 200:

```json
[
  {
    "id": "00000000-0000-0000-0000-000000000000",
    "name": "string",
    "seller_name": "string",
    "member_since": "2026-11-30T10:00:00Z",
    "product_count": 1,
    "in_stock_count": 1
  }
]
```

## GET `/api/v1/shops/{id}`

Group: Danh mục và sản phẩm

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "name": "string",
  "seller_name": "string",
  "member_since": "2026-11-30T10:00:00Z",
  "product_count": 1,
  "in_stock_count": 1
}
```
