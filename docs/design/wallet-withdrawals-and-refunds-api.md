# API design: Wallet withdrawals, refund closure and seller packages

Contract of the endpoints this user story adds. Generated from the OpenAPI description of the running backend (`docs/api/openapi.json`); the values below are placeholders that show the shape.

Errors are returned as `application/problem+json` with a `code` and a Vietnamese `detail`. Money is a string of whole VND. Writes that can be repeated take an `Idempotency-Key` header.

## POST `/api/v1/seller/program/packages/vnpay`

Group: Chương trình người bán: cấp tin cậy, gói VIP/Pro, xác minh

| Parameter | In | Required |
| --- | --- | --- |
| Idempotency-Key | header | yes |

Request body:

```json
{
  "key": "string"
}
```

Response 200:

```json
{
  "id": "string",
  "status": "string",
  "payment_url": "string"
}
```

## POST `/api/v1/operations/refunds/{id}/manual-close`

Group: Thanh toán đơn hàng và hoàn tiền

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Request body:

```json
{
  "outcome": "string",
  "evidenceKind": "string",
  "evidenceRef": "string",
  "note": "string"
}
```

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "order_id": "00000000-0000-0000-0000-000000000000",
  "order_number": "string",
  "amount": "string",
  "reason_code": "string",
  "status": "string",
  "requested_at": "2026-11-30T10:00:00Z",
  "processed_at": "2026-11-30T10:00:00Z",
  "failure_note": "string",
  "requested_by": "00000000-0000-0000-0000-000000000000",
  "approved_by": "00000000-0000-0000-0000-000000000000",
  "case_id": "00000000-0000-0000-0000-000000000000",
  "provider_mode": "string",
  "buyer_name": "string",
  "seller_name": "string",
  "requested_by_name": "string",
  "case_type": "string",
  "case_detail": "string",
  "decision": "string",
  "decision_note": "string",
  "evidence": [
    "string"
  ],
  "manual_closure": {
    "outcome": "string",
    "evidence_kind": "string",
    "evidence_ref": "string",
    "note": "string",
    "closed_by_name": "string",
    "closed_at": "2026-11-30T10:00:00Z"
  }
}
```

## GET `/api/v1/wallet/bank-accounts`

Group: Ví Buyer (demo)

Response 200:

```json
[
  {
    "id": "00000000-0000-0000-0000-000000000000",
    "bank_code": "string",
    "bank_name": "string",
    "account_number": "string",
    "account_holder": "string",
    "created_at": "2026-11-30T10:00:00Z"
  }
]
```

## POST `/api/v1/wallet/bank-accounts`

Group: Ví Buyer (demo)

Request body:

```json
{
  "bankCode": "string",
  "accountNumber": "string",
  "accountHolder": "string"
}
```

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "bank_code": "string",
  "bank_name": "string",
  "account_number": "string",
  "account_holder": "string",
  "created_at": "2026-11-30T10:00:00Z"
}
```

## DELETE `/api/v1/wallet/bank-accounts/{id}`

Group: Ví Buyer (demo)

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "key": true
}
```

## GET `/api/v1/wallet/banks`

Group: Ví Buyer (demo)

Response 200:

```json
[
  {
    "code": "string",
    "name": "string"
  }
]
```

## GET `/api/v1/wallet/withdrawals`

Group: Ví Buyer (demo)

Response 200:

```json
[
  {
    "id": "00000000-0000-0000-0000-000000000000",
    "status": "string",
    "amount": "string",
    "bank_code": "string",
    "bank_name": "string",
    "account_number": "string",
    "account_holder": "string",
    "reference": "string",
    "bank_transaction_id": "string",
    "failure_code": "string",
    "note": "string",
    "requested_at": "2026-11-30T10:00:00Z",
    "finished_at": "2026-11-30T10:00:00Z",
    "expected_at": "2026-11-30T10:00:00Z"
  }
]
```

## POST `/api/v1/wallet/withdrawals`

Group: Ví Buyer (demo)

| Parameter | In | Required |
| --- | --- | --- |
| Idempotency-Key | header | yes |

Request body:

```json
{
  "accountId": "string",
  "amount": "string"
}
```

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "status": "string",
  "amount": "string",
  "bank_code": "string",
  "bank_name": "string",
  "account_number": "string",
  "account_holder": "string",
  "reference": "string",
  "bank_transaction_id": "string",
  "failure_code": "string",
  "note": "string",
  "requested_at": "2026-11-30T10:00:00Z",
  "finished_at": "2026-11-30T10:00:00Z",
  "expected_at": "2026-11-30T10:00:00Z"
}
```

## GET `/api/v1/wallet/withdrawals/{id}`

Group: Ví Buyer (demo)

| Parameter | In | Required |
| --- | --- | --- |
| id | path | yes |

Response 200:

```json
{
  "id": "00000000-0000-0000-0000-000000000000",
  "status": "string",
  "amount": "string",
  "bank_code": "string",
  "bank_name": "string",
  "account_number": "string",
  "account_holder": "string",
  "reference": "string",
  "bank_transaction_id": "string",
  "failure_code": "string",
  "note": "string",
  "requested_at": "2026-11-30T10:00:00Z",
  "finished_at": "2026-11-30T10:00:00Z",
  "expected_at": "2026-11-30T10:00:00Z"
}
```
