# ApplyTrack API Documentation

Base URL: `http://localhost:5000/api`
All bodies are JSON. Protected routes need the header `Authorization: Bearer <token>`.

**Error format** (all errors): `{ "success": false, "message": "Readable message", "errors": [{ "field": "email", "message": "..." }] }` (`errors` only for validation failures).

| Code | Meaning |
|------|---------|
| 200 / 201 | Success / Created |
| 400 | Validation failed or invalid id |
| 401 | Missing, invalid or expired token; wrong credentials |
| 404 | Not found (also returned for other users' records) |
| 409 | Email already registered |
| 500 | Unexpected server error |

## Authentication

### POST /auth/register
Body: `{ "name": "Navya", "email": "navya@example.com", "password": "secret123" }`
`201` → `{ "success": true, "token": "<jwt>", "user": { "id", "name", "email", "createdAt" } }`
Rules: name required (max 60), valid email, password min 6 chars. `409` if the email exists.

### POST /auth/login
Body: `{ "email", "password" }` → `200` same shape as register. `401 Invalid email or password` for any wrong credential.

### GET /auth/me (protected)
`200` → `{ "success": true, "user": {...} }`

## Applications (all protected, scoped to the logged-in user)

Fields: `companyName*`, `jobRole*`, `jobDescription`, `jobType` (Full-time | Part-time | Internship | Contract | Remote), `location`, `salary`, `applicationDate` (ISO date), `status` (Applied | Interview | Selected | Rejected), `jobUrl` (valid URL), `notes`, `interviews` (`[{ round*, date, notes }]`). `*` = required on create.

### POST /applications
`201` → `{ success, application }`. `userId` comes from the token, never from the body.

### GET /applications
Optional query params: `search` (company, role or location; case-insensitive), `status` (`All` or one status), `sort` (`newest` default | `oldest`, by application date).
`200` → `{ success, count, applications: [...] }`

### GET /applications/:id
`200` → `{ success, application }`. `400` invalid id, `404` not found or not yours.

### PUT /applications/:id
Partial update: send only the fields to change. `200` → `{ success, application }`.

### DELETE /applications/:id
`200` → `{ success: true, message: "Application deleted" }`

## Dashboard

### GET /dashboard/stats (protected)
```json
{ "success": true, "stats": {
  "total": 7, "applied": 3, "interview": 2, "selected": 1, "rejected": 1,
  "byStatus": { "Applied": 3, "Interview": 2, "Selected": 1, "Rejected": 1 },
  "monthly": [{ "month": "Jul", "count": 0 }],
  "recent": [{ "_id": "...", "companyName": "...", "jobRole": "...", "status": "...", "applicationDate": "..." }]
} }
```
`monthly` always has 6 entries (last six months); `recent` has up to 5.

## Profile

### GET /users/profile (protected) → `{ success, user }`
### PUT /users/profile (protected)
Body (all optional): `{ "name", "email", "password", "currentPassword" }`. Changing the password requires a correct `currentPassword` (`400` otherwise). `409` if the email belongs to someone else.

## Health
### GET /health → `{ "success": true, "message": "ApplyTrack API is running" }`
