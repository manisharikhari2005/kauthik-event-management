# Database

PostgreSQL is reached through Sequelize. One instance exists in
`server/src/config/database.ts`. Models import it and never create their own.

## Connection

Configured by environment variables, validated in `config/env.ts`:

```
DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DB_LOGGING
```

`connectDatabase()` runs `sequelize.authenticate()` at startup. The process
stops when the connection fails.

## Model rules

- Define models as classes extending `Model` in `server/src/models/`.
- Register every model, and every association, in `models/index.ts`.
- Table and column names use snake_case (`underscored: true`).
- Timestamps are on by default (`created_at`, `updated_at`).
- Use a UUID primary key for public-facing records.
- Keep secrets out of models. Store only the bcrypt hash.

## Current models

- `Organization` stores account details and the bcrypt password hash.
- `Event` belongs to one organization through `organization_id`; an
  organization can own many events. Event slugs are globally unique.
- `TicketCategory` belongs to an event and stores a free-ticket capacity and
  optional sale window. `(event_id, name)` is unique.
- `Registration` belongs to an event and a ticket category. It stores the
  attendee's name, normalized email, optional phone number, and JSONB answer
  snapshots. `(event_id, attendee_email)` is unique.
- `RegistrationForm` stores the event's ordered, configurable form fields as
  JSONB, with one form per event.
- `EventLandingPage` stores the event's template content, sections, highlights,
  and theme as JSONB, with one configuration per event.

The event API derives `organization_id` from the verified JWT identity, not
from request data.

Private ticket, form, landing-page, attendee, and dashboard queries scope
through the authenticated organization's event records. Public event queries
filter to `status = 'published'`; they do not return draft or closed events.

Public registration runs in a PostgreSQL transaction, locks the event and
ticket category, checks the sale window and current registration count, and
creates the registration before releasing those locks. This prevents
overbooking under concurrent submissions. Registrations cannot be deleted
through the current API; an event or ticket category with registrations is
protected from deletion.

## Schema changes

The server currently calls `sequelize.sync()` at startup without `force` or
`alter`; this creates missing tables and associations, including ticket,
registration, form, and landing-page tables. It does not provide a versioned
migration workflow and is not sufficient for controlled production schema
rollouts.

For ongoing schema changes, add Sequelize CLI migrations:

1. Add `sequelize-cli` and a `.sequelizerc` that points to `src/config`.
2. Store migrations in `server/migrations/` and seeders in `server/seeders/`.
3. Run `npx sequelize-cli db:migrate` per environment.

Use migrations before relying on automatic schema changes in production.
