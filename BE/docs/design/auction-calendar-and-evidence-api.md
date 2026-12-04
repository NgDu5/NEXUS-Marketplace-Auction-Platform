# API design: Auction event calendar and complaint evidence

Contract of the endpoints this user story adds. Generated from the OpenAPI description of the running backend (`docs/api/openapi.json`); the values below are placeholders that show the shape.

Errors are returned as `application/problem+json` with a `code` and a Vietnamese `detail`. Money is a string of whole VND. Writes that can be repeated take an `Idempotency-Key` header.

## GET `/api/v1/cases`

Group: Khiếu nại, hủy đơn và trả hàng

Response 200:

```json
[
  {
    "id": "00000000-0000-0000-0000-000000000000",
    "order_id": "00000000-0000-0000-0000-000000000000",
    "order_number": "string",
    "case_type": "string",
    "status": "string",
    "summary": "string",
    "opened_at": "2026-11-30T10:00:00Z",
    "due_at": "2026-11-30T10:00:00Z",
    "overdue": true,
    "assigned": true,
    "mine": true,
    "decision": "string",
    "return_status": "string"
  }
]
```

## GET `/api/v1/cases/{id}`

Group: Khiếu nại, hủy đơn và trả hàng

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "header": {
    "id": "00000000-0000-0000-0000-000000000000",
    "order_id": "00000000-0000-0000-0000-000000000000",
    "order_number": "string",
    "case_type": "string",
    "status": "string",
    "summary": "string",
    "opened_at": "2026-11-30T10:00:00Z",
    "due_at": "2026-11-30T10:00:00Z",
    "overdue": true,
    "assigned": true,
    "mine": true,
    "decision": "string",
    "return_status": "string"
  },
  "complaint_kind": "string",
  "detail": "string",
  "seller_response": "string",
  "seller_responded_at": "2026-11-30T10:00:00Z",
  "assignee_name": "string",
  "assigned_at": "2026-11-30T10:00:00Z",
  "return_note": "string",
  "return_updated_at": "2026-11-30T10:00:00Z",
  "decision_note": "string",
  "decided_at": "2026-11-30T10:00:00Z",
  "order": {
    "id": "00000000-0000-0000-0000-000000000000",
    "order_number": "string",
    "status": "string",
    "total_amount": "string",
    "buyer_name": "string",
    "seller_name": "string",
    "paid_at": "2026-11-30T10:00:00Z",
    "delivered_at": "2026-11-30T10:00:00Z",
    "first_title": "string",
    "return_address": "string"
  },
  "notes": [
    {
      "id": "00000000-0000-0000-0000-000000000000",
      "kind": "string",
      "author_name": "string",
      "body": "string",
      "created_at": "2026-11-30T10:00:00Z"
    }
  ],
  "evidence": [
    {
      "id": "00000000-0000-0000-0000-000000000000"
    }
  ],
  "refunds": [
    {
      "id": "00000000-0000-0000-0000-000000000000",
      "status": "string",
      "amount": "string",
      "provider_mode": "string"
    }
  ],
  "allowed_decisions": [
    "string"
  ]
}
```

## POST `/api/v1/orders/{id}/complaint-evidence`

Group: Khiếu nại, hủy đơn và trả hàng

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
  "key": "string"
}
```

## POST `/api/v1/seller/cases/{id}/evidence`

Group: Khiếu nại, hủy đơn và trả hàng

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
  "key": "string"
}
```

## POST `/api/v1/operations/auction-events/month`

Group: Phiên đấu giá chung

Request body:

```json
{
  "year": 1,
  "month": 1
}
```

Response 200:

```json
{
  "month": "string",
  "created": 1,
  "total": 1,
  "events": [
    {
      "id": "00000000-0000-0000-0000-000000000000",
      "slot_key": "string",
      "kind": "string",
      "starts_at": "2026-11-30T10:00:00Z",
      "base_ends_at": "2026-11-30T10:00:00Z",
      "phase": "string",
      "lot_count": 1,
      "running_lots": 1,
      "server_time": "2026-11-30T10:00:00Z",
      "moved_from": "2026-11-30T10:00:00Z"
    }
  ]
}
```

## POST `/api/v1/operations/auction-events/{id}/move`

Group: Phiên đấu giá chung

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "date": "string",
  "reason": "string"
}
```

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "slot_key": "string",
  "kind": "string",
  "starts_at": "2026-11-30T10:00:00Z",
  "base_ends_at": "2026-11-30T10:00:00Z",
  "phase": "string",
  "lot_count": 1,
  "running_lots": 1,
  "server_time": "2026-11-30T10:00:00Z",
  "moved_from": "2026-11-30T10:00:00Z"
}
```
