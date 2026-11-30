# API design: Announcements and notification inbox

Contract of the endpoints this user story adds. Generated from the OpenAPI description of the running backend (`docs/api/openapi.json`); the values below are placeholders that show the shape.

Errors are returned as `application/problem+json` with a `code` and a Vietnamese `detail`. Money is a string of whole VND. Writes that can be repeated take an `Idempotency-Key` header.

## GET `/api/v1/announcements`

Group: Thông báo

Response 200:

```json
[
  {
    "id": "00000000-0000-0000-0000-000000000000",
    "kind": "string",
    "message": "string",
    "created_at": "2026-11-30T10:00:00Z",
    "expires_at": "2026-11-30T10:00:00Z"
  }
]
```
