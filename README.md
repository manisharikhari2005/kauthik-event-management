# Kauthik

Kauthik is a full-stack event management platform in active development. The
current implementation provides an organization signup and login flow, a
dashboard shell, and a small REST API foundation. Event creation, public
registration, and attendee management are planned, but are not implemented yet.

## Current implementation

- Marketing landing page and responsive signup/login pages.
- Organization signup and login backed by the API, with bcrypt password
  hashing and JWT access tokens.
- JWT authentication and role-authorization middleware, ready for protected
  API routes.
- Dashboard shell that displays the signed-in organization's stored profile.
  Dashboard counts and event lists are placeholders, not live data.
- Express API with request validation, shared response envelopes, error
  handling, and a health endpoint.
- PostgreSQL connection through Sequelize and an `Organization` model.
  The server currently calls `sequelize.sync()` at startup; migrations have
  not been added.

The project has no event or registration APIs yet. See [Planned features](#planned-features)
for the remaining MVP work.

## Technology stack

| Area | Technology |
| --- | --- |
| Client | Next.js App Router, React, TypeScript, Tailwind CSS |
| Server | Node.js, Express, TypeScript |
| Database | PostgreSQL, Sequelize |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| Validation | Zod |
| Workspaces | npm workspaces |

## Project structure

```text
kauthik/
├── client/                         Next.js application
│   └── src/
│       ├── app/                    Landing, login, signup, dashboard routes
│       ├── components/             Shared authentication form
│       ├── config/                 Client configuration
│       ├── hooks/                  Shared client hooks (planned)
│       ├── lib/                    API request helper
│       ├── services/               API resource services (planned)
│       └── types/                  Client API types
├── server/                         Express API
│   └── src/
│       ├── components/             UI component currently present in source
│       ├── config/                 Environment and Sequelize configuration
│       ├── controllers/            Authentication and health handlers
│       ├── middleware/             Authentication, validation, and errors
│       ├── models/                 Sequelize model registry
│       ├── routes/                 API route registration
│       ├── services/               Business services (planned)
│       ├── types/                  Express type augmentation
│       ├── utils/                  API errors and async-handler helper
│       └── validators/             Zod request schemas
├── docs/                           Architecture, API, and database docs
├── package.json                    npm workspaces and root scripts
└── .gitignore
```

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- PostgreSQL 14 or newer, running locally or reachable from the server

## Local setup

1. Install the workspace dependencies from the project root:

   ```sh
   npm install
   ```

2. Create the local PostgreSQL database:

   ```sh
   createdb kauthik_db
   ```

   Ensure the PostgreSQL user and password you configure below can connect to
   this database.

3. Create `client/.env.local` and `server/.env` using the placeholder examples
   below. Replace every placeholder before starting the application. These
   local environment files are ignored by Git.

   `client/.env.local`:

   ```dotenv
   NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1
   ```

   `server/.env`:

   ```dotenv
   NODE_ENV=development
   PORT=4000
   API_PREFIX=/api/v1
   CORS_ORIGIN=http://localhost:3000
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=kauthik_db
   DB_USER=<your-postgres-user>
   DB_PASSWORD=<your-local-database-password>
   DB_LOGGING=false
   JWT_SECRET=<generate-a-random-secret-at-least-32-characters>
   JWT_EXPIRES_IN=1d
   BCRYPT_SALT_ROUNDS=10
   ```

   `JWT_SECRET` is required and must be at least 32 characters. Do not use the
   placeholder values as production credentials or commit local environment
   files.

4. Start both workspaces:

   ```sh
   npm run dev
   ```

   The client is served at `http://localhost:3000` and the API at
   `http://localhost:4000`.

The API currently synchronizes Sequelize models at startup. Production database
schema management through migrations is planned and not yet available.

## Available API endpoints

All endpoints use the `/api/v1` prefix and JSON responses.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1` | API name and version |
| `GET` | `/api/v1/health` | API liveness check |
| `POST` | `/api/v1/auth/signup` | Create an organization account |
| `POST` | `/api/v1/auth/login` | Authenticate an organization account |

Signup expects `name`, `email`, and `password`; login expects `email` and
`password`. Successful authentication returns a JWT and the organization
profile. The API uses a `{ "success": true, "data": ... }` success envelope and
a `{ "success": false, "message": "...", "errors": ... }` failure envelope.
There are no event or registration endpoints yet.

## Development and validation commands

Run these commands from the project root:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run client and server together |
| `npm run dev:client` | Run only the Next.js client |
| `npm run dev:server` | Run only the Express API |
| `npm run typecheck` | Type-check both workspaces |
| `npm run build` | Build the server and client |
| `npm run start --workspace server` | Run the compiled API after building |
| `npm run start --workspace client` | Serve the built client |

## Planned features

- Event creation, editing, listing, detail pages, and lifecycle management.
- Public event pages and participant registration.
- Registration capacity and duplicate-registration handling.
- Organizer attendee management and live dashboard statistics.
- Database migrations and a production-safe schema workflow.
- Automated API and client tests.
- Production deployment configuration and operational documentation.

## Documentation

- [Architecture](docs/architecture.md)
- [API conventions](docs/api-conventions.md)
- [Database](docs/database.md)
