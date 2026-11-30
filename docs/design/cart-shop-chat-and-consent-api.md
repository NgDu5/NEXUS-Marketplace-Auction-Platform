# API design: Saved cart, shop chat and legal consent

Contract of the endpoints this user story adds. Generated from the OpenAPI description of the running backend (`docs/api/openapi.json`); the values below are placeholders that show the shape.

Errors are returned as `application/problem+json` with a `code` and a Vietnamese `detail`. Money is a string of whole VND. Writes that can be repeated take an `Idempotency-Key` header.

## GET `/api/v1/me/consents`

Group: Điều khoản và chính sách

Response 200:

```json
{
  "version": "string",
  "accepted": [
    "string"
  ]
}
```

## POST `/api/v1/me/consents`

Group: Điều khoản và chính sách

Request body:

```json
{
  "key": "string"
}
```

Response 200:

```json
{
  "version": "string",
  "accepted": [
    "string"
  ]
}
```
