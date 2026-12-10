# API conventions

Base URL: `http://localhost:4000/api/v1` (prefix set by `API_PREFIX`).

## Resources

- Plural nouns: `/events`, `/registrations`, `/users`.
- Nested resources only for real ownership: `/events/:eventId/registrations`.
- Standard methods: `GET` list, `GET` one, `POST` create, `PATCH` partial
  update, `DELETE` remove.
- Pagination: `?page=1&limit=20`, validated by `paginationQuerySchema`.
- IDs are UUID strings.

## Response envelope

Success:

```json
{ "success": true, "data": { } }
```

Failure:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": { "email": ["Invalid email"] }
}
```

`data` carries an object or an array. `errors` appears only for validation.

## Status codes

| Code | Meaning |
| --- | --- |
| 200 | OK |
| 201 | Created |
| 204 | No content |
| 400 | Malformed request |
| 401 | Missing or invalid token |
| 403 | Authenticated but not allowed |
| 404 | Resource not found |
| 409 | Conflict (duplicate email, seat limit) |
| 422 | Validation failed |
| 500 | Unexpected server error |

## Authentication

- Protected endpoints expect `Authorization: Bearer <jwt>`.
- The token payload carries `sub` (user id) and `role`.
- `authenticate` verifies the token and sets `req.auth`.
- `authorize("admin")` restricts a route by role.
- Passwords are hashed with bcrypt. Never return a password hash.

## Current endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/v1` | API name and version |
| GET | `/api/v1/health` | Liveness check |

Feature endpoints are added when business features start.
