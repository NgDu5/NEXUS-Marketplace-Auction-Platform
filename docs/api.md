# API v1

| Method | Endpoint | Request | Kết quả |
|---|---|---|---|
| GET | `/api/v1/projects?page=0&size=20` | size 1..100 | 200 array ProjectView |
| GET | `/api/v1/projects/{uuid}` | | 200 hoặc 404 |
| POST | `/api/v1/projects` | `{"name":"Release"}` | 201 + Location |
| PUT | `/api/v1/projects/{uuid}` | `{"name":"Release","status":"COMPLETED","version":0}` | 200 hoặc 409 |
| GET | `/api/v1/reports/summary` | | `{"totalProjects":1}` |

ProjectView: id UUID, name, status ACTIVE/COMPLETED/ARCHIVED, version, createdAt ISO-8601 UTC.

Business errors dùng RFC 9457 Problem Details và requestId; authentication/authorization dùng HTTP 401/403 theo Spring Security. Mọi phản hồi có X-Request-ID. Không gửi stacktrace cho client.
