# API design: Audit log, reconciliation queue and assistant quota

Contract of the endpoints this user story adds. Generated from the OpenAPI description of the running backend (`docs/api/openapi.json`); the values below are placeholders that show the shape.

Errors are returned as `application/problem+json` with a `code` and a Vietnamese `detail`. Money is a string of whole VND. Writes that can be repeated take an `Idempotency-Key` header.

## GET `/api/v1/operations/reconciliation`

Group: Chuẩn bị, vận đơn mô phỏng và hàng đợi ngoại lệ

| Parameter | In | Required |
| --- | --- | --- |
| kind | query | no |
| q | query | no |
| page | query | no |
| size | query | no |

Response 200:

```json
{
  "rows": [
    {
      "kind": "string",
      "reason": "string",
      "order_id": "00000000-0000-0000-0000-000000000000",
      "order_number": "string",
      "case_id": "00000000-0000-0000-0000-000000000000",
      "provider": "string",
      "since": "2026-11-30T10:00:00Z",
      "due_at": "2026-11-30T10:00:00Z",
      "last_synced_at": "2026-11-30T10:00:00Z"
    }
  ],
  "has_more": true
}
```
