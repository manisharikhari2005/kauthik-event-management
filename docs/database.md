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

Planned models: `User`, `Event`, `Registration`. They are not created yet.

## Schema changes

`sequelize.sync()` is not used. Schema changes will use the Sequelize CLI:

1. Add `sequelize-cli` and a `.sequelizerc` that points to `src/config`.
2. Store migrations in `server/migrations/` and seeders in `server/seeders/`.
3. Run `npx sequelize-cli db:migrate` per environment.

Do this with the first business model, so no empty migration folders exist now.
