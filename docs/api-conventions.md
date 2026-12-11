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
| 409 | Conflict (duplicate email/slug, full capacity, or protected deletion) |
| 422 | Validation failed |
| 500 | Unexpected server error |

## Authentication

- Protected endpoints expect `Authorization: Bearer <jwt>`.
- The token payload carries `sub` (organization id) and `role`.
- `authenticate` verifies the token and sets `req.auth`.
- Event endpoints require an organization token and scope every operation to
  the organization in `req.auth`.
- Passwords are hashed with bcrypt. Never return a password hash.

## Implemented endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/v1` | API name and version |
| GET | `/api/v1/health` | Liveness check |
| POST | `/api/v1/auth/signup` | Create an organization account |
| POST | `/api/v1/auth/login` | Authenticate an organization account |
| POST | `/api/v1/events` | Create an event for the authenticated organization |
| GET | `/api/v1/events` | List the authenticated organization's events |
| GET | `/api/v1/events/:id` | Get one event owned by the organization |
| PATCH | `/api/v1/events/:id` | Update one event owned by the organization |
| DELETE | `/api/v1/events/:id` | Delete an event with no registrations |
| GET, POST | `/api/v1/events/:eventId/tickets` | List or create free ticket categories |
| PATCH, DELETE | `/api/v1/events/:eventId/tickets/:ticketId` | Update or remove a category |
| GET, PUT | `/api/v1/events/:eventId/registration-form` | Read or save custom attendee fields |
| GET, PUT | `/api/v1/events/:eventId/landing-page` | Read or save public page content/theme |
| GET | `/api/v1/events/:eventId/registrations` | Search, filter, and paginate attendees |
| GET | `/api/v1/events/:eventId/registrations/export` | Export matching attendees as CSV |
| GET | `/api/v1/dashboard/summary` | Organization event and registration metrics |
| GET | `/api/v1/public/events/:slug` | Read a published event and public configuration |
| POST | `/api/v1/public/events/:slug/registrations` | Register an attendee without an account |

All event-management, ticket, registration, export, form, landing-page, and
dashboard routes require `Authorization: Bearer <jwt>`. Event ownership is
always derived from the verified token. The API returns `404` when an event
does not exist or is not owned by the authenticated organization.

The public event routes do not require authentication and only return events
whose status is `published`. Registration validates configured form answers,
checks ticket sale dates, and serializes capacity updates in a database
transaction. Event/email uniqueness prevents duplicate registrations.

List registrations accepts `search`, `ticketCategoryId`, `page`, and `limit`
query parameters. The export route accepts the same search and category
filters but exports all matching rows rather than only one page.
