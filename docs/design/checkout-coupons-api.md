# API design: Coupons at checkout

Contract of the endpoints this user story adds. Generated from the OpenAPI description of the running backend (`docs/api/openapi.json`); the values below are placeholders that show the shape.

Errors are returned as `application/problem+json` with a `code` and a Vietnamese `detail`. Money is a string of whole VND. Writes that can be repeated take an `Idempotency-Key` header.

## GET `/api/v1/admin/coupons`

Group: Mã giảm giá

Response 200:

```json
[
  {
    "id": "00000000-0000-0000-0000-000000000000",
    "code": "string",
    "title": "string",
    "kind": "string",
    "percent_bps": 1,
    "amount": "string",
    "max_discount": "string",
    "min_order": "string",
    "category_id": "00000000-0000-0000-0000-000000000000",
    "category_name": "string",
    "user_id": "00000000-0000-0000-0000-000000000000",
    "grant_on": "string",
    "template": true,
    "starts_at": "2026-11-30T10:00:00Z",
    "ends_at": "2026-11-30T10:00:00Z",
    "total_limit": 1,
    "per_user_limit": 1,
    "used_count": 1,
    "status": "string",
    "phase": "string",
    "new_buyer_only": true,
    "public_text": "string",
    "product_id": "00000000-0000-0000-0000-000000000000",
    "product_title": "string"
  }
]
```

## POST `/api/v1/admin/coupons`

Group: Mã giảm giá

Request body:

```json
{
  "code": "string",
  "title": "string",
  "kind": "string",
  "percentBps": 1,
  "amount": "string",
  "maxDiscount": "string",
  "minOrder": "string",
  "categoryId": "string",
  "userId": "string",
  "grantOn": "string",
  "startsAt": "2026-11-30T10:00:00Z",
  "endsAt": "2026-11-30T10:00:00Z",
  "totalLimit": 1,
  "perUserLimit": 1,
  "productId": "string",
  "newBuyerOnly": true,
  "draft": true
}
```

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "code": "string",
  "title": "string",
  "kind": "string",
  "percent_bps": 1,
  "amount": "string",
  "max_discount": "string",
  "min_order": "string",
  "category_id": "00000000-0000-0000-0000-000000000000",
  "category_name": "string",
  "user_id": "00000000-0000-0000-0000-000000000000",
  "grant_on": "string",
  "template": true,
  "starts_at": "2026-11-30T10:00:00Z",
  "ends_at": "2026-11-30T10:00:00Z",
  "total_limit": 1,
  "per_user_limit": 1,
  "used_count": 1,
  "status": "string",
  "phase": "string",
  "new_buyer_only": true,
  "public_text": "string",
  "product_id": "00000000-0000-0000-0000-000000000000",
  "product_title": "string"
}
```

## POST `/api/v1/admin/coupons/preview`

Group: Mã giảm giá

Request body:

```json
{
  "code": "string",
  "title": "string",
  "kind": "string",
  "percentBps": 1,
  "amount": "string",
  "maxDiscount": "string",
  "minOrder": "string",
  "categoryId": "string",
  "userId": "string",
  "grantOn": "string",
  "startsAt": "2026-11-30T10:00:00Z",
  "endsAt": "2026-11-30T10:00:00Z",
  "totalLimit": 1,
  "perUserLimit": 1,
  "productId": "string",
  "newBuyerOnly": true,
  "draft": true
}
```

Response 200:

```json
{
  "public_text": "string",
  "samples": [
    {
      "cart": "string",
      "applies": true,
      "discount": "string",
      "buyer_pays": "string"
    }
  ],
  "payer": "string",
  "max_per_use": "string",
  "max_total_cost": "string",
  "warnings": [
    "string"
  ]
}
```

## GET `/api/v1/admin/coupons/report`

Group: Mã giảm giá

Response 200:

```json
{
  "coupons": [
    {
      "code": "string",
      "title": "string",
      "kind": "string",
      "redemptions": 1,
      "released": 1,
      "discount_total": "string"
    }
  ],
  "months": [
    {
      "month": "string",
      "orders": 1,
      "goods": "string",
      "discount": "string",
      "shipping_discount": "string",
      "commission": "string",
      "net": "string",
      "seller_shipping_discount": "string"
    }
  ]
}
```

## GET `/api/v1/admin/coupons/suggest-code`

Group: Mã giảm giá

Response 200:

```json
{
  "code": "string"
}
```

## DELETE `/api/v1/admin/coupons/{id}`

Group: Mã giảm giá

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "key": true
}
```

## PATCH `/api/v1/admin/coupons/{id}`

Group: Mã giảm giá

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "status": "string",
  "endsAt": "2026-11-30T10:00:00Z",
  "totalLimit": 1,
  "title": "string"
}
```

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "code": "string",
  "title": "string",
  "kind": "string",
  "percent_bps": 1,
  "amount": "string",
  "max_discount": "string",
  "min_order": "string",
  "category_id": "00000000-0000-0000-0000-000000000000",
  "category_name": "string",
  "user_id": "00000000-0000-0000-0000-000000000000",
  "grant_on": "string",
  "template": true,
  "starts_at": "2026-11-30T10:00:00Z",
  "ends_at": "2026-11-30T10:00:00Z",
  "total_limit": 1,
  "per_user_limit": 1,
  "used_count": 1,
  "status": "string",
  "phase": "string",
  "new_buyer_only": true,
  "public_text": "string",
  "product_id": "00000000-0000-0000-0000-000000000000",
  "product_title": "string"
}
```

## PUT `/api/v1/admin/coupons/{id}`

Group: Mã giảm giá

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "code": "string",
  "title": "string",
  "kind": "string",
  "percentBps": 1,
  "amount": "string",
  "maxDiscount": "string",
  "minOrder": "string",
  "categoryId": "string",
  "userId": "string",
  "grantOn": "string",
  "startsAt": "2026-11-30T10:00:00Z",
  "endsAt": "2026-11-30T10:00:00Z",
  "totalLimit": 1,
  "perUserLimit": 1,
  "productId": "string",
  "newBuyerOnly": true,
  "draft": true
}
```

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "code": "string",
  "title": "string",
  "kind": "string",
  "percent_bps": 1,
  "amount": "string",
  "max_discount": "string",
  "min_order": "string",
  "category_id": "00000000-0000-0000-0000-000000000000",
  "category_name": "string",
  "user_id": "00000000-0000-0000-0000-000000000000",
  "grant_on": "string",
  "template": true,
  "starts_at": "2026-11-30T10:00:00Z",
  "ends_at": "2026-11-30T10:00:00Z",
  "total_limit": 1,
  "per_user_limit": 1,
  "used_count": 1,
  "status": "string",
  "phase": "string",
  "new_buyer_only": true,
  "public_text": "string",
  "product_id": "00000000-0000-0000-0000-000000000000",
  "product_title": "string"
}
```

## POST `/api/v1/admin/coupons/{id}/publish`

Group: Mã giảm giá

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "code": "string",
  "title": "string",
  "kind": "string",
  "percent_bps": 1,
  "amount": "string",
  "max_discount": "string",
  "min_order": "string",
  "category_id": "00000000-0000-0000-0000-000000000000",
  "category_name": "string",
  "user_id": "00000000-0000-0000-0000-000000000000",
  "grant_on": "string",
  "template": true,
  "starts_at": "2026-11-30T10:00:00Z",
  "ends_at": "2026-11-30T10:00:00Z",
  "total_limit": 1,
  "per_user_limit": 1,
  "used_count": 1,
  "status": "string",
  "phase": "string",
  "new_buyer_only": true,
  "public_text": "string",
  "product_id": "00000000-0000-0000-0000-000000000000",
  "product_title": "string"
}
```

## GET `/api/v1/coupons/available`

Group: Mã giảm giá

| Parameter | In | Required |
| --- | --- | --- |
| seller | query | no |

Response 200:

```json
[
  {
    "code": "string",
    "title": "string",
    "kind": "string",
    "percent_bps": 1,
    "amount": "string",
    "max_discount": "string",
    "min_order": "string",
    "category_name": "string",
    "ends_at": "2026-11-30T10:00:00Z",
    "personal": true,
    "left": 1,
    "shop": true,
    "new_buyer_only": true,
    "public_text": "string",
    "unavailable_reason": "string",
    "product_title": "string"
  }
]
```

## GET `/api/v1/seller/coupons`

Group: Mã giảm giá

Response 200:

```json
[
  {
    "id": "00000000-0000-0000-0000-000000000000",
    "code": "string",
    "title": "string",
    "kind": "string",
    "percent_bps": 1,
    "amount": "string",
    "max_discount": "string",
    "min_order": "string",
    "category_id": "00000000-0000-0000-0000-000000000000",
    "category_name": "string",
    "user_id": "00000000-0000-0000-0000-000000000000",
    "grant_on": "string",
    "template": true,
    "starts_at": "2026-11-30T10:00:00Z",
    "ends_at": "2026-11-30T10:00:00Z",
    "total_limit": 1,
    "per_user_limit": 1,
    "used_count": 1,
    "status": "string",
    "phase": "string",
    "new_buyer_only": true,
    "public_text": "string",
    "product_id": "00000000-0000-0000-0000-000000000000",
    "product_title": "string"
  }
]
```

## POST `/api/v1/seller/coupons`

Group: Mã giảm giá

Request body:

```json
{
  "code": "string",
  "title": "string",
  "kind": "string",
  "percentBps": 1,
  "amount": "string",
  "maxDiscount": "string",
  "minOrder": "string",
  "categoryId": "string",
  "userId": "string",
  "grantOn": "string",
  "startsAt": "2026-11-30T10:00:00Z",
  "endsAt": "2026-11-30T10:00:00Z",
  "totalLimit": 1,
  "perUserLimit": 1,
  "productId": "string",
  "newBuyerOnly": true,
  "draft": true
}
```

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "code": "string",
  "title": "string",
  "kind": "string",
  "percent_bps": 1,
  "amount": "string",
  "max_discount": "string",
  "min_order": "string",
  "category_id": "00000000-0000-0000-0000-000000000000",
  "category_name": "string",
  "user_id": "00000000-0000-0000-0000-000000000000",
  "grant_on": "string",
  "template": true,
  "starts_at": "2026-11-30T10:00:00Z",
  "ends_at": "2026-11-30T10:00:00Z",
  "total_limit": 1,
  "per_user_limit": 1,
  "used_count": 1,
  "status": "string",
  "phase": "string",
  "new_buyer_only": true,
  "public_text": "string",
  "product_id": "00000000-0000-0000-0000-000000000000",
  "product_title": "string"
}
```

## POST `/api/v1/seller/coupons/preview`

Group: Mã giảm giá

Request body:

```json
{
  "code": "string",
  "title": "string",
  "kind": "string",
  "percentBps": 1,
  "amount": "string",
  "maxDiscount": "string",
  "minOrder": "string",
  "categoryId": "string",
  "userId": "string",
  "grantOn": "string",
  "startsAt": "2026-11-30T10:00:00Z",
  "endsAt": "2026-11-30T10:00:00Z",
  "totalLimit": 1,
  "perUserLimit": 1,
  "productId": "string",
  "newBuyerOnly": true,
  "draft": true
}
```

Response 200:

```json
{
  "public_text": "string",
  "samples": [
    {
      "cart": "string",
      "applies": true,
      "discount": "string",
      "buyer_pays": "string"
    }
  ],
  "payer": "string",
  "max_per_use": "string",
  "max_total_cost": "string",
  "warnings": [
    "string"
  ]
}
```

## GET `/api/v1/seller/coupons/report`

Group: Mã giảm giá

Response 200:

```json
[
  {
    "code": "string",
    "title": "string",
    "kind": "string",
    "redemptions": 1,
    "released": 1,
    "discount_total": "string"
  }
]
```

## GET `/api/v1/seller/coupons/suggest-code`

Group: Mã giảm giá

Response 200:

```json
{
  "code": "string"
}
```

## DELETE `/api/v1/seller/coupons/{id}`

Group: Mã giảm giá

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "key": true
}
```

## PATCH `/api/v1/seller/coupons/{id}`

Group: Mã giảm giá

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "status": "string",
  "endsAt": "2026-11-30T10:00:00Z",
  "totalLimit": 1,
  "title": "string"
}
```

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "code": "string",
  "title": "string",
  "kind": "string",
  "percent_bps": 1,
  "amount": "string",
  "max_discount": "string",
  "min_order": "string",
  "category_id": "00000000-0000-0000-0000-000000000000",
  "category_name": "string",
  "user_id": "00000000-0000-0000-0000-000000000000",
  "grant_on": "string",
  "template": true,
  "starts_at": "2026-11-30T10:00:00Z",
  "ends_at": "2026-11-30T10:00:00Z",
  "total_limit": 1,
  "per_user_limit": 1,
  "used_count": 1,
  "status": "string",
  "phase": "string",
  "new_buyer_only": true,
  "public_text": "string",
  "product_id": "00000000-0000-0000-0000-000000000000",
  "product_title": "string"
}
```

## PUT `/api/v1/seller/coupons/{id}`

Group: Mã giảm giá

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "code": "string",
  "title": "string",
  "kind": "string",
  "percentBps": 1,
  "amount": "string",
  "maxDiscount": "string",
  "minOrder": "string",
  "categoryId": "string",
  "userId": "string",
  "grantOn": "string",
  "startsAt": "2026-11-30T10:00:00Z",
  "endsAt": "2026-11-30T10:00:00Z",
  "totalLimit": 1,
  "perUserLimit": 1,
  "productId": "string",
  "newBuyerOnly": true,
  "draft": true
}
```

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "code": "string",
  "title": "string",
  "kind": "string",
  "percent_bps": 1,
  "amount": "string",
  "max_discount": "string",
  "min_order": "string",
  "category_id": "00000000-0000-0000-0000-000000000000",
  "category_name": "string",
  "user_id": "00000000-0000-0000-0000-000000000000",
  "grant_on": "string",
  "template": true,
  "starts_at": "2026-11-30T10:00:00Z",
  "ends_at": "2026-11-30T10:00:00Z",
  "total_limit": 1,
  "per_user_limit": 1,
  "used_count": 1,
  "status": "string",
  "phase": "string",
  "new_buyer_only": true,
  "public_text": "string",
  "product_id": "00000000-0000-0000-0000-000000000000",
  "product_title": "string"
}
```

## POST `/api/v1/seller/coupons/{id}/publish`

Group: Mã giảm giá

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "code": "string",
  "title": "string",
  "kind": "string",
  "percent_bps": 1,
  "amount": "string",
  "max_discount": "string",
  "min_order": "string",
  "category_id": "00000000-0000-0000-0000-000000000000",
  "category_name": "string",
  "user_id": "00000000-0000-0000-0000-000000000000",
  "grant_on": "string",
  "template": true,
  "starts_at": "2026-11-30T10:00:00Z",
  "ends_at": "2026-11-30T10:00:00Z",
  "total_limit": 1,
  "per_user_limit": 1,
  "used_count": 1,
  "status": "string",
  "phase": "string",
  "new_buyer_only": true,
  "public_text": "string",
  "product_id": "00000000-0000-0000-0000-000000000000",
  "product_title": "string"
}
```
