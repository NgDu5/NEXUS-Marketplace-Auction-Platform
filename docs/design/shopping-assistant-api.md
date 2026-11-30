# API design: Shopping assistant and shipment retries

Contract of the endpoints this user story adds. Generated from the OpenAPI description of the running backend (`docs/api/openapi.json`); the values below are placeholders that show the shape.

Errors are returned as `application/problem+json` with a `code` and a Vietnamese `detail`. Money is a string of whole VND. Writes that can be repeated take an `Idempotency-Key` header.

This story adds no endpoint of its own: it changes the behaviour of existing ones and the database schema.
