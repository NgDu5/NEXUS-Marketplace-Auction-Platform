# API design: Collector dossiers, appraisals and saved searches

Contract of the endpoints this user story adds. Generated from the OpenAPI description of the running backend (`docs/api/openapi.json`); the values below are placeholders that show the shape.

Errors are returned as `application/problem+json` with a `code` and a Vietnamese `detail`. Money is a string of whole VND. Writes that can be repeated take an `Idempotency-Key` header.

## GET `/api/v1/dossier-evidence/{productId}/{mediaId}`

Group: dossier-controller

| Parameter | In | Required |
| --- | --- | --- |
| productId | path | yes |
| mediaId | path | yes |

Response 200:

```json
"string"
```

## GET `/api/v1/operations/moderation/dossier-appraisals`

Group: dossier-controller

| Parameter | In | Required |
| --- | --- | --- |
| status | query | no |
| limit | query | no |
| offset | query | no |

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

## POST `/api/v1/operations/moderation/dossier-appraisals/{id}/claim`

Group: dossier-controller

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

## POST `/api/v1/operations/moderation/dossier-appraisals/{id}/complete`

Group: dossier-controller

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "outcome": "string",
  "note": "string"
}
```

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

## GET `/api/v1/operations/moderation/products/{id}/dossier`

Group: dossier-controller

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

## POST `/api/v1/operations/moderation/products/{id}/dossier/check`

Group: dossier-controller

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "revision": 1
}
```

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

## GET `/api/v1/products/{id}/dossier`

Group: dossier-controller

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

## GET `/api/v1/seller/products/{id}/dossier`

Group: dossier-controller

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

## PUT `/api/v1/seller/products/{id}/dossier`

Group: dossier-controller

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "revision": 1,
  "maker": "string",
  "period": "string",
  "material": "string",
  "dimensions": "string",
  "marks": "string",
  "conditionDescription": "string",
  "provenance": "string",
  "photos": {
    "key": "string"
  },
  "evidenceIds": [
    "00000000-0000-0000-0000-000000000000"
  ],
  "cameraModel": "string",
  "serialNumber": "string",
  "bodyCondition": "string",
  "lensCondition": "string"
}
```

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

## GET `/api/v1/seller/products/{id}/dossier/appraisals`

Group: dossier-controller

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

## POST `/api/v1/seller/products/{id}/dossier/appraisals`

Group: dossier-controller

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "revision": 1
}
```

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

## POST `/api/v1/seller/products/{id}/dossier/evidence`

Group: dossier-controller

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "file": "<file>"
}
```

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000"
}
```

## GET `/api/v1/me/saved-searches`

Group: Tìm kiếm đã lưu

Response 200:

```json
[
  {
    "id": "00000000-0000-0000-0000-000000000000",
    "name": "string",
    "filters": {
      "q": "string",
      "category": "00000000-0000-0000-0000-000000000000",
      "minPrice": 1,
      "maxPrice": 1,
      "inStock": true,
      "maker": "string",
      "period": "string"
    },
    "alerts": true,
    "created_at": "2026-11-30T10:00:00Z"
  }
]
```

## POST `/api/v1/me/saved-searches`

Group: Tìm kiếm đã lưu

Request body:

```json
{
  "revision": 1,
  "maker": "string",
  "period": "string",
  "material": "string",
  "dimensions": "string",
  "marks": "string",
  "conditionDescription": "string",
  "provenance": "string",
  "photos": {
    "key": "string"
  },
  "evidenceIds": [
    "00000000-0000-0000-0000-000000000000"
  ],
  "cameraModel": "string",
  "serialNumber": "string",
  "bodyCondition": "string",
  "lensCondition": "string"
}
```

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "name": "string",
  "filters": {
    "q": "string",
    "category": "00000000-0000-0000-0000-000000000000",
    "minPrice": 1,
    "maxPrice": 1,
    "inStock": true,
    "maker": "string",
    "period": "string"
  },
  "alerts": true,
  "created_at": "2026-11-30T10:00:00Z"
}
```

## DELETE `/api/v1/me/saved-searches/{id}`

Group: Tìm kiếm đã lưu

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "removed": true
}
```

## PUT `/api/v1/me/saved-searches/{id}`

Group: Tìm kiếm đã lưu

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "revision": 1,
  "maker": "string",
  "period": "string",
  "material": "string",
  "dimensions": "string",
  "marks": "string",
  "conditionDescription": "string",
  "provenance": "string",
  "photos": {
    "key": "string"
  },
  "evidenceIds": [
    "00000000-0000-0000-0000-000000000000"
  ],
  "cameraModel": "string",
  "serialNumber": "string",
  "bodyCondition": "string",
  "lensCondition": "string"
}
```

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "name": "string",
  "filters": {
    "q": "string",
    "category": "00000000-0000-0000-0000-000000000000",
    "minPrice": 1,
    "maxPrice": 1,
    "inStock": true,
    "maker": "string",
    "period": "string"
  },
  "alerts": true,
  "created_at": "2026-11-30T10:00:00Z"
}
```

## PATCH `/api/v1/me/saved-searches/{id}/alerts`

Group: Tìm kiếm đã lưu

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "alerts": true
}
```

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "name": "string",
  "filters": {
    "q": "string",
    "category": "00000000-0000-0000-0000-000000000000",
    "minPrice": 1,
    "maxPrice": 1,
    "inStock": true,
    "maker": "string",
    "period": "string"
  },
  "alerts": true,
  "created_at": "2026-11-30T10:00:00Z"
}
```
