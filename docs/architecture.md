# Architecture

## Overview

```mermaid
flowchart LR
  B[Browser] -->|HTTP JSON| N[Next.js client :3000]
  N -->|REST /api/v1| E[Express server :4000]
  E --> C[Controllers]
  C --> S[Services]
  S --> M[Sequelize models]
  M --> P[(PostgreSQL)]
```

The client and the server are separate npm workspaces. The client never
imports server code. All communication uses the REST API.

## Backend layers

A request moves in one direction:

```
route → middleware (auth, validate) → controller → service → model → database
```

| Layer | Folder | Responsibility | Must not |
| --- | --- | --- | --- |
| Entry | `src/index.ts` | Connect to the database, listen, shut down cleanly | Hold routes |
| App | `src/app.ts` | Middleware chain, mount `/api/v1` | Bind a port |
| Routes | `src/routes/` | Map method + path to a controller | Hold business logic |
| Middleware | `src/middleware/` | Auth, validation, errors, 404 | Query models |
| Controllers | `src/controllers/` | Read request, call a service, send the response | Contain business rules |
| Services | `src/services/` | Business rules, transactions, external calls | Touch `req` or `res` |
| Models | `src/models/` | Table shape and associations | Send HTTP responses |
| Validators | `src/validators/` | Zod schemas for body, query, params | Query the database |
| Config | `src/config/` | Validated env, Sequelize instance | Depend on routes |
| Utils | `src/utils/` | Small shared helpers | Depend on business code |

Rules:

- One router file per resource, mounted in `src/routes/index.ts`.
- Every async handler uses `asyncHandler`, so errors reach `errorHandler`.
- Throw `AppError(message, statusCode)` for expected failures.
- Validate input with the `validate()` middleware before the controller runs.
- URLs are versioned under `/api/v1`; breaking changes move to `/api/v2`.

## Frontend layers

| Folder | Responsibility |
| --- | --- |
| `src/app/` | Routes, layouts, metadata, global CSS (App Router) |
| `src/components/` | Reusable components, grouped by `ui/`, `layout/`, feature |
| `src/hooks/` | Shared stateful logic |
| `src/services/` | Typed API functions, one file per resource |
| `src/lib/` | Generic helpers such as the fetch wrapper |
| `src/config/` | Static app configuration |
| `src/types/` | Shared TypeScript types |

Rules:

- Server Components by default; `"use client"` only when required.
- Components do not call `fetch`. They use `services/` or a hook.
- `services/` calls `apiRequest` from `lib/api-client.ts`.
- The API base URL comes from `NEXT_PUBLIC_API_BASE_URL`.

## Monorepo

- Root `package.json` declares npm workspaces and shared scripts.
- `client/` and `server/` each have their own `package.json` and tsconfig and
  can be installed and started alone.
- No shared package exists yet. Add `packages/shared` only when both sides
  need the same types or Zod schemas; do not duplicate silently.
