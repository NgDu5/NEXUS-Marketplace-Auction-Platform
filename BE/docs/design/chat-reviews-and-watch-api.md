# API design: Support chat, order reviews, followed shops and watched auctions

Contract of the endpoints this user story adds. Generated from the OpenAPI description of the running backend (`docs/api/openapi.json`); the values below are placeholders that show the shape.

Errors are returned as `application/problem+json` with a `code` and a Vietnamese `detail`. Money is a string of whole VND. Writes that can be repeated take an `Idempotency-Key` header.

## GET `/api/v1/conversations`

Group: Tin nhắn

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

## POST `/api/v1/conversations`

Group: Tin nhắn

Request body:

```json
{
  "kind": "string",
  "orderId": "string",
  "caseId": "string",
  "subject": "string",
  "text": "string",
  "startKey": "00000000-0000-0000-0000-000000000000",
  "sellerId": "00000000-0000-0000-0000-000000000000"
}
```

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

## POST `/api/v1/conversations/assistant/actions/{id}/confirm`

Group: Tin nhắn

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "state": "string",
  "message": "string",
  "link": "string"
}
```

## POST `/api/v1/conversations/assistant/actions/{id}/dismiss`

Group: Tin nhắn

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "state": "string",
  "message": "string",
  "link": "string"
}
```

## POST `/api/v1/conversations/assistant/answer`

Group: Tin nhắn

Request body:

```json
{
  "question": "string"
}
```

Response 200:

```json
{
  "kind": "string",
  "citations": [
    {
      "id": "string",
      "topicId": "string",
      "title": "string",
      "excerpt": "string"
    }
  ]
}
```

## GET `/api/v1/conversations/assistant/availability`

Group: Tin nhắn

Response 200:

```json
{
  "geminiEnabled": true,
  "agent": true
}
```

## POST `/api/v1/conversations/assistant/chat`

Group: Tin nhắn

Request body:

```json
{
  "question": "string",
  "history": [
    {
      "role": "string",
      "text": "string"
    }
  ]
}
```

Response 200:

```json
{
  "mode": "string",
  "text": "string",
  "cards": [
    {
      "kind": "string",
      "ref": "string",
      "title": "string",
      "subtitle": "string",
      "lines": [
        "string"
      ],
      "link": "string"
    }
  ],
  "actions": [
    {
      "id": "00000000-0000-0000-0000-000000000000",
      "kind": "string",
      "title": "string",
      "lines": [
        "string"
      ],
      "confirm_label": "string",
      "expires_at": "2026-11-30T10:00:00Z"
    }
  ],
  "sources": [
    {
      "id": "string",
      "topicId": "string",
      "title": "string",
      "excerpt": "string"
    }
  ],
  "needs_staff": true
}
```

## GET `/api/v1/conversations/assistant/orders`

Group: Tin nhắn

| Parameter | In | Required |
| --- | --- | --- |
| q | query | no |

Response 200:

```json
[
  {
    "id": "00000000-0000-0000-0000-000000000000",
    "order_number": "string",
    "status": "string",
    "delivery_status": "string"
  }
]
```

## GET `/api/v1/conversations/support`

Group: Tin nhắn

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000"
}
```

## GET `/api/v1/conversations/{id}`

Group: Tin nhắn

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

## POST `/api/v1/conversations/{id}/close`

Group: Tin nhắn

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

## POST `/api/v1/conversations/{id}/messages`

Group: Tin nhắn

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "text": "string"
}
```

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

## GET `/api/v1/operations/conversations`

Group: Tin nhắn

| Parameter | In | Required |
| --- | --- | --- |
| state | query | no |
| owner | query | no |
| topic | query | no |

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

## POST `/api/v1/operations/conversations/{id}/claim`

Group: Tin nhắn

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

## GET `/api/v1/me/auction-watch`

Group: auction-watch-controller

| Parameter | In | Required |
| --- | --- | --- |
| page | query | no |

Response 200:

```json
[
  {
    "id": "00000000-0000-0000-0000-000000000000",
    "title": "string",
    "status": "string",
    "starts_at": "2026-11-30T10:00:00Z",
    "ends_at": "2026-11-30T10:00:00Z",
    "remind": true
  }
]
```

## DELETE `/api/v1/me/auction-watch/{id}`

Group: auction-watch-controller

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "following": true,
  "remind": true
}
```

## GET `/api/v1/me/auction-watch/{id}`

Group: auction-watch-controller

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "following": true,
  "remind": true
}
```

## PUT `/api/v1/me/auction-watch/{id}`

Group: auction-watch-controller

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "remind": true
}
```

Response 200:

```json
{
  "following": true,
  "remind": true
}
```

## GET `/api/v1/operations/review-moderation`

Group: Đánh giá đơn hàng

| Parameter | In | Required |
| --- | --- | --- |
| q | query | no |
| hidden | query | no |
| page | query | no |

Response 200:

```json
{
  "reviews": [
    {
      "order_id": "00000000-0000-0000-0000-000000000000",
      "order_number": "string",
      "shop_name": "string",
      "product_title": "string",
      "review": {},
      "hidden_at": "2026-11-30T10:00:00Z",
      "hidden_reason": "string"
    }
  ],
  "has_next": true
}
```

## POST `/api/v1/operations/review-moderation/{id}/hide`

Group: Đánh giá đơn hàng

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "reason": "string"
}
```

Response 200:

```json
{
  "key": true
}
```

## GET `/api/v1/orders/{id}/reviews`

Group: Đánh giá đơn hàng

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "can_review": true,
  "review_until": "2026-11-30T10:00:00Z",
  "reviews": [
    {
      "product_id": "00000000-0000-0000-0000-000000000000",
      "review": {},
      "hidden": true,
      "editable": true,
      "reply_allowed": true
    }
  ]
}
```

## POST `/api/v1/orders/{id}/reviews`

Group: Đánh giá đơn hàng

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |
| productId | query | no |

Request body:

```json
{
  "rating": 1,
  "comment": "string"
}
```

Response 200:

```json
{
  "can_review": true,
  "review_until": "2026-11-30T10:00:00Z",
  "reviews": [
    {
      "product_id": "00000000-0000-0000-0000-000000000000",
      "review": {},
      "hidden": true,
      "editable": true,
      "reply_allowed": true
    }
  ]
}
```

## PATCH `/api/v1/orders/{id}/reviews/{reviewId}`

Group: Đánh giá đơn hàng

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |
| reviewId | path | yes |

Request body:

```json
{
  "rating": 1,
  "comment": "string"
}
```

Response 200:

```json
{
  "can_review": true,
  "review_until": "2026-11-30T10:00:00Z",
  "reviews": [
    {
      "product_id": "00000000-0000-0000-0000-000000000000",
      "review": {},
      "hidden": true,
      "editable": true,
      "reply_allowed": true
    }
  ]
}
```

## POST `/api/v1/orders/{id}/reviews/{reviewId}/reply`

Group: Đánh giá đơn hàng

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |
| reviewId | path | yes |

Request body:

```json
{
  "reply": "string"
}
```

Response 200:

```json
{
  "can_review": true,
  "review_until": "2026-11-30T10:00:00Z",
  "reviews": [
    {
      "product_id": "00000000-0000-0000-0000-000000000000",
      "review": {},
      "hidden": true,
      "editable": true,
      "reply_allowed": true
    }
  ]
}
```

## GET `/api/v1/products/{id}/reviews`

Group: Đánh giá đơn hàng

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |
| page | query | no |

Response 200:

```json
{
  "count": 1,
  "average": 1.5,
  "reviews": [
    {
      "id": "00000000-0000-0000-0000-000000000000",
      "reviewer": "string",
      "rating": 1,
      "comment": "string",
      "created_at": "2026-11-30T10:00:00Z",
      "edited_at": "2026-11-30T10:00:00Z",
      "seller_reply": "string",
      "seller_replied_at": "2026-11-30T10:00:00Z"
    }
  ]
}
```

## GET `/api/v1/shops/{id}/reviews`

Group: Đánh giá đơn hàng

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |
| page | query | no |

Response 200:

```json
{
  "count": 1,
  "average": 1.5,
  "reviews": [
    {
      "id": "00000000-0000-0000-0000-000000000000",
      "reviewer": "string",
      "rating": 1,
      "comment": "string",
      "created_at": "2026-11-30T10:00:00Z",
      "edited_at": "2026-11-30T10:00:00Z",
      "seller_reply": "string",
      "seller_replied_at": "2026-11-30T10:00:00Z"
    }
  ]
}
```
