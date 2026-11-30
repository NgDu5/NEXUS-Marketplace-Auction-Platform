# API design: Coupon campaigns and seller payouts

Contract of the endpoints this user story adds. Generated from the OpenAPI description of the running backend (`docs/api/openapi.json`); the values below are placeholders that show the shape.

Errors are returned as `application/problem+json` with a `code` and a Vietnamese `detail`. Money is a string of whole VND. Writes that can be repeated take an `Idempotency-Key` header.

## GET `/api/v1/operations/payout-holds/order`

Group: Kiểm soát dòng tiền: giữ tiền, duyệt giải ngân, bằng chứng

| Parameter | In | Required |
| --- | --- | --- |
| number | query | yes |

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "order_number": "string",
  "seller_name": "string",
  "total_amount": "string",
  "status": "string",
  "released": true,
  "held": true
}
```

## GET `/api/v1/seller/reports/sales/export`

Group: Báo cáo bán hàng của người bán

| Parameter | In | Required |
| --- | --- | --- |
| from | query | yes |
| to | query | yes |

Response 200:

```json
"string"
```
