# services/

Business logic that is not HTTP-specific: registration rules, capacity checks,
email dispatch, token issuing.

- One file per domain (`auth.service.ts`, `event.service.ts`).
- Services receive plain data, not `Request`/`Response` objects.
- Services may use models; controllers must not contain business rules.
- Controllers and routes stay thin and only translate HTTP.
