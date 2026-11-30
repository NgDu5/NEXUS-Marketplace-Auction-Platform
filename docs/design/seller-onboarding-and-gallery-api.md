# API design: Seller onboarding, package payment and product gallery

Contract of the endpoints this user story adds. Generated from the OpenAPI description of the running backend (`docs/api/openapi.json`); the values below are placeholders that show the shape.

Errors are returned as `application/problem+json` with a `code` and a Vietnamese `detail`. Money is a string of whole VND. Writes that can be repeated take an `Idempotency-Key` header.

## GET `/api/v1/auctions/{id}/dossier`

Group: Đấu giá

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "nodeType": "ARRAY",
  "string": true,
  "valueNode": true,
  "container": true,
  "object": true,
  "pojo": true,
  "short": true,
  "int": true,
  "long": true,
  "double": true,
  "bigDecimal": true,
  "bigInteger": true,
  "textual": true,
  "boolean": true,
  "binary": true,
  "floatingPointNumber": true,
  "integralNumber": true,
  "missingNode": true,
  "number": true,
  "array": true,
  "empty": true,
  "null": true,
  "float": true,
  "embeddedValue": true
}
```

## GET `/api/v1/operations/seller-applications/{id}/documents/{document}`

Group: Hồ sơ đăng ký bán hàng

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |
| document | path | yes |

Response 200:

```json
"string"
```

## GET `/api/v1/orders/{id}/dossiers`

Group: Đơn hàng

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
[
  {
    "nodeType": "ARRAY",
    "string": true,
    "valueNode": true,
    "container": true,
    "object": true,
    "pojo": true,
    "short": true,
    "int": true,
    "long": true,
    "double": true,
    "bigDecimal": true,
    "bigInteger": true,
    "textual": true,
    "boolean": true,
    "binary": true,
    "floatingPointNumber": true,
    "integralNumber": true,
    "missingNode": true,
    "number": true,
    "array": true,
    "empty": true,
    "null": true,
    "float": true,
    "embeddedValue": true
  }
]
```

## POST `/api/v1/seller/program/description-draft`

Group: Chương trình người bán: cấp tin cậy, gói VIP/Pro, xác minh

Request body:

```json
{
  "categoryId": "00000000-0000-0000-0000-000000000000",
  "title": "string",
  "condition": "string",
  "attributes": {
    "key": "string"
  }
}
```

Response 200:

```json
{
  "description": "string"
}
```
