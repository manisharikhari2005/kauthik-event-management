# Kauthik

Kauthik is a full-stack event management and free-registration platform for
organizations and communities. Organizations can create and publish events,
configure ticket capacity and registration forms, collect public registrations,
and manage attendees from an authenticated workspace.

## Implemented features

- Marketing landing page and responsive signup/login pages.
- Organization signup and login backed by the API, with bcrypt password
  hashing and JWT access tokens.
- JWT authentication and role-authorization middleware used by protected event
  routes.
- Authenticated event creation, listing, detail, editing, and deletion. Event
  access is scoped to the organization identified by the verified JWT.
- Public event pages at `/e/:slug`; only published events are returned by the
  public API.
- Free ticket categories with sale windows, live remaining capacity, and
  transactional capacity enforcement to prevent overbooking.
- A configurable registration form supporting text, long text, email, phone,
  number, dropdown, radio, checkbox, and date fields.
- Public attendee registration with server-side validation, unique
  event-scoped registration IDs, duplicate-email prevention, and a confirmation
  page.
- Organization-owned attendee lists with search, ticket-category filtering,
  pagination, answer details, and CSV export.
- An event landing-page editor with Conference, Community, and Workshop
  starting layouts, editable sections, theme colors, and a live preview.
- Dashboard statistics, upcoming and recent events, and recent registrations
  loaded from PostgreSQL.
- Polished event detail and public event pages, using Lucide icons and the
  Kauthik navy, ivory, and terracotta palette.
- Express API with request validation, shared response envelopes, error
  handling, and a health endpoint.
- PostgreSQL connection through Sequelize with Organization, Event, Ticket
  Category, Registration, Registration Form, and Event Landing Page models.
  Registration answers and page/form configuration are stored as PostgreSQL
  JSONB.
- The server synchronizes Sequelize models with PostgreSQL at startup.

Event-management APIs require an organization JWT. Public event viewing and
registration do not require an account. See
[Known limitations](#known-limitations) and
[Planned features](#planned-features) for current gaps and future work.

## Demo and deployment

- Demo video: _[Add demo video URL before submission]_
- Live deployment: _[Add live deployment URL before submission]_

## Technology stack

| Area | Technology |
| --- | --- |
| Client | Next.js App Router, React, TypeScript, Tailwind CSS, Lucide |
| Server | Node.js, Express, TypeScript |
| Database | PostgreSQL, Sequelize |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| Validation | Zod |
| Workspaces | npm workspaces |

## Project structure

```text
kauthik/
├── client/                         Next.js application
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app/                    Public, auth, dashboard, event, and attendee routes
│       ├── components/             Authentication and event-management UI
│       ├── config/                 Client configuration
│       ├── hooks/                  Shared organization session hook
│       ├── lib/                    API request and event date/time helpers
│       ├── services/               Typed event, ticket, and registration APIs
│       └── types/                  Client API and domain types
├── server/                         Express API
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── components/             Legacy auth form; not used by the API runtime
│       ├── config/                 Environment and Sequelize configuration
│       ├── controllers/            Auth, event, registration, and dashboard handlers
│       ├── middleware/             Authentication, validation, and errors
│       ├── models/                 Sequelize models and associations
│       ├── routes/                 Auth, public, dashboard, and event routes
│       ├── services/               Event, ticket, and registration logic
│       ├── types/                  Express augmentation and domain types
│       ├── utils/                  API errors and async-handler helper
│       └── validators/             Zod request schemas
├── docs/                           Architecture, API, and database docs
├── package.json                    npm workspaces and root scripts
├── package-lock.json               Workspace dependency lockfile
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

   ```text
   createdb kauthik_db
   ```

   This command works in PowerShell and Unix-based shells when PostgreSQL's
   command-line tools are on `PATH`. Ensure the PostgreSQL user and password
   you configure below can connect to this database.

3. Copy the tracked examples to local environment files. In Windows
   PowerShell:

   ```powershell
   Copy-Item client\.env.example client\.env.local
   Copy-Item server\.env.example server\.env
   ```

   On macOS or Linux:

   ```sh
   cp client/.env.example client/.env.local
   cp server/.env.example server/.env
   ```

   Update `DB_USER` and `DB_PASSWORD` in `server/.env` for your local
   PostgreSQL installation, and replace `JWT_SECRET` with a random value of at
   least 32 characters. `NEXT_PUBLIC_API_BASE_URL` in the client example
   points to the local API by default. Local environment files are ignored by
   Git; the `.env.example` files are safe templates and should remain tracked.
   Never use the example placeholders as production credentials.

4. Start both workspaces:

   ```sh
   npm run dev
   ```

   The client is served at `http://localhost:3000` and the API at
   `http://localhost:4000`.

## Available API endpoints

All endpoints use the `/api/v1` prefix and JSON responses.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1` | API name and version |
| `GET` | `/api/v1/health` | API liveness check |
| `POST` | `/api/v1/auth/signup` | Create an organization account |
| `POST` | `/api/v1/auth/login` | Authenticate an organization account |
| `POST` | `/api/v1/events` | Create an event for the authenticated organization |
| `GET` | `/api/v1/events` | List that organization's events |
| `GET` | `/api/v1/events/:id` | Get one event owned by the organization |
| `PATCH` | `/api/v1/events/:id` | Update one event owned by the organization |
| `DELETE` | `/api/v1/events/:id` | Delete an event with no registrations |
| `GET` | `/api/v1/events/:eventId/tickets` | List owned event ticket categories and availability |
| `POST` | `/api/v1/events/:eventId/tickets` | Create a free ticket category |
| `PATCH` | `/api/v1/events/:eventId/tickets/:ticketId` | Update a category (capacity cannot fall below tickets sold) |
| `DELETE` | `/api/v1/events/:eventId/tickets/:ticketId` | Delete a category with no registrations |
| `GET` | `/api/v1/events/:eventId/registration-form` | Get the event registration form |
| `PUT` | `/api/v1/events/:eventId/registration-form` | Save the event registration form |
| `GET` | `/api/v1/events/:eventId/landing-page` | Get landing-page content and theme |
| `PUT` | `/api/v1/events/:eventId/landing-page` | Save landing-page content and theme |
| `GET` | `/api/v1/events/:eventId/registrations` | Search/filter/paginate owned event registrations |
| `GET` | `/api/v1/events/:eventId/registrations/export` | Download filtered registrations as CSV |
| `GET` | `/api/v1/dashboard/summary` | Get live organization dashboard statistics |
| `GET` | `/api/v1/public/events/:slug` | Get a published event and public registration configuration |
| `POST` | `/api/v1/public/events/:slug/registrations` | Register an attendee without an organization account |

Signup expects `name`, `email`, and `password`; login expects `email` and
`password`. Successful authentication returns a JWT and the organization
profile. All event-management, ticket, registration-list, CSV, landing-page,
form-builder, and dashboard endpoints require
`Authorization: Bearer <token>`. Ownership is determined from the verified
token, not request data. The two `/public/events/:slug` endpoints do not
require authentication and do not expose draft or closed events.

Ticket capacity is checked in a PostgreSQL transaction while locking the
event/ticket rows. A category cannot be oversold, registrations use a unique
event-and-email constraint, and categories or events with registrations
cannot be deleted. Registration confirmations are shown in the registering
browser tab.

The JSON API uses a `{ "success": true, "data": ... }` success envelope and a
`{ "success": false, "message": "...", "errors": ... }` failure envelope. The
CSV export endpoint returns `text/csv`.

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

## Known limitations

- Email delivery is not implemented. Registration confirmation is shown in
  the attendee's browser.
- Ticketing is currently free; payment processing is not implemented.
- QR ticket generation and QR-based check-in are not implemented.
- Versioned database migrations are not configured. The server calls
  `sequelize.sync()` at startup to create missing tables.
- No automated test suite is currently included.

## Planned features

- Versioned Sequelize migrations and a production-safe schema rollout process;
  the server currently synchronizes models at startup.
- Automated unit, API integration, and browser end-to-end tests.
- Add email confirmations, reminders, and organizer/attendee notifications.
- Add paid ticketing, payment processing, QR-based check-in, and refunds.
- Production deployment, monitoring, rate limiting, and operational
  documentation.
- Richer landing-page layout templates and attendee communication workflows.

## Documentation

- [Architecture](docs/architecture.md)
- [API conventions](docs/api-conventions.md)
- [Database](docs/database.md)
