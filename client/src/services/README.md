# services/

Browser-side API functions, one file per backend resource
(for example `events.service.ts`, `registrations.service.ts`).

- Every function calls `apiRequest` from `lib/api-client.ts`.
- Functions return typed data and throw `ApiError` on failure.
- No React code in this folder. Components and hooks consume these functions.
