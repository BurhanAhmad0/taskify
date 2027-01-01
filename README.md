# Task Manager

A Node.js monorepo containing an Express API and a React web application.

## Prerequisites

- Node.js
- npm
- MongoDB running locally for database-backed features

## Installation

Install workspace dependencies from the repository root:

```bash
npm install
```

## Environment

Copy `apps/api/.env.example` to `apps/api/.env` and `apps/web/.env.example` to `apps/web/.env`, then configure each file for your environment.

The API defaults to port `3000`, MongoDB at `mongodb://localhost:27017/task_db`, and frontend origin `http://localhost:5173`. Configuration is validated when the API starts. `PORT` must be between 1 and 65535, `MONGODB_URI` must use `mongodb://` or `mongodb+srv://`, and `CORS_ORIGIN` must be an HTTP or HTTPS origin without a path.

The API also requires separate `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values. Generate each independently with `openssl rand -base64 48`; keep them in the host's secret manager, never in source control. Production requires both secrets to be at least 32 bytes, plus explicit `MONGODB_URI` and `CORS_ORIGIN` values. `BCRYPT_SALT_ROUNDS` accepts values from 10 to 16 (default: 10), and `LOG_LEVEL` accepts Pino levels (default: `info`).

Set `VITE_BASE_URI` in `apps/web/.env` to the API origin, for example `http://localhost:3000/api/v1`. Vite embeds this value into the web build.

## Run the API

```bash
npm run dev:api
```

The development server starts with Nodemon.

## Tests

Run the API and frontend test suites from the repository root with `npm run test:api` and `npm run test:web`. To run the HTTP-level API integration tests and frontend API-client integration tests together, run:

```bash
npm run test:integration
```

Run only one integration suite with `npm run test:integration:api` or `npm run test:integration:web`. These suites exercise the API HTTP routes/middleware with mocked services and the frontend API services with a mocked HTTP adapter; they do not require a separate database or a running server.

Run browser-based end-to-end tests across the web app, API, and MongoDB with:

```bash
npm run test:e2e
```

E2E tests require MongoDB at `127.0.0.1:27017` by default and use a separate `task_manager_e2e` database. Set `E2E_MONGODB_URI` to use another dedicated test database. The test runner starts and stops its own API and Vite servers on ports `3100` and `5174`; override these with `E2E_API_PORT` and `E2E_WEB_PORT` if needed. Install the Playwright browser once with `npx playwright install chromium` if it is not already available.

## Production commands from the repository root

Build the web app, then start the API and web preview in separate terminals:

```bash
npm run build:web
npm run start:api
npm run start:web
```

`npm run start:api` starts the API with `NODE_ENV=production`; provide production MongoDB, CORS, and JWT settings in `apps/api/.env`. Set `CORS_ORIGIN` to the web origin used by Vite preview (default: `http://localhost:4173`). `npm run start:web` serves the built app on Vite preview's default local address and port `4173`. Rebuild with `npm run build` after changing `VITE_BASE_URI`.

## Code quality

Run these commands from the repository root:

```bash
npm run lint
npm run format:check
```

Use `npm run lint:fix` to apply automatic lint fixes and `npm run format` to format the project.

## Continuous integration (CI)

The GitHub Actions workflow in `.github/workflows/ci.yml` runs on every push and pull request. It installs the locked dependencies with `npm ci`, runs ESLint and both API/frontend test suites, and builds the web app. A green workflow means those checks passed; it does not deploy the app.

To prevent unverified changes from merging, enable branch protection for the repository's default branch on GitHub and require the **Validate application** check. Render and Vercel connect to the same GitHub repository and automatically deploy pushes to their production branch; keep production deployments on the protected default branch.

## Learning deployment: Render API + Vercel frontend

This repository includes a Render Blueprint (`render.yaml`) for the API and
`vercel.json` for the Vite frontend. The initial configuration uses Render's
free web-service plan and the platforms' generated HTTPS hostnames. It is
intended for learning/demo use; Render's free service can sleep while idle and
may have a cold start.

### What each service does

- **Atlas** stores app data. Create a database user limited to the app database
  and use its connection string as `MONGODB_URI`.
- **Render** runs the Express API. The Blueprint sets `NODE_ENV=production`,
  generates separate JWT secrets, asks you to provide `MONGODB_URI` and
  `CORS_ORIGIN`, and checks `/health` after deploy. Render supplies `PORT`.
- **Vercel** builds and serves the React app from the repository root. Set
  `VITE_BASE_URI` to `/api/v1`; the Vercel rewrite proxies API requests to
  Render on the same origin. Vite embeds this value at build time, so changing
  it requires a new Vercel build.
- **GitHub Actions** runs lint, API tests, frontend tests, and the production
  web build. It validates changes; Render/Vercel perform the deployments.

### First deployment, step by step

1. Push the repository to GitHub and wait for the **Validate application**
   workflow to pass. In GitHub branch protection, require that check before
   merging to the default branch.
2. In MongoDB Atlas, create the Free cluster and a database user with only the
   permissions the app needs on `task_db`. Keep the connection string private.
3. Create/import the frontend project in Vercel using the same repository and
   repository root (`.`). `vercel.json` supplies the install, build, output,
   and client-side route fallback settings. Note the Vercel production URL.
   The site will not work fully until the API and frontend environment are
   configured in later steps.
4. In Render, choose **New → Blueprint**, connect this GitHub repository, and
   review `render.yaml`. Add the Atlas connection string when Render prompts
   for `MONGODB_URI`, and the exact Vercel URL for `CORS_ORIGIN`. Render
   generates the two JWT secrets.
5. For Atlas network access, allow the outbound CIDR ranges shown for the
   Render service in Render's **Connect → Outbound** panel. Avoid allowing
   `0.0.0.0/0` for a production database.
6. In Vercel's **Production** environment variables, set `VITE_BASE_URI` to
   `/api/v1`, then redeploy Vercel. The Vercel rewrite proxies these requests
   to `https://task-manager-api-macm.onrender.com`.
7. Check `https://<render-service>.onrender.com/health`. A healthy response
   must report the database as `Ok`; then open the Vercel URL and test signup,
   login, and API-backed pages.

Both platforms provide HTTPS for their generated domains. When a Vercel or
Render hostname changes, update `CORS_ORIGIN` or `VITE_BASE_URI` as applicable
and redeploy.

### Authentication cookies through the API proxy

The Vercel rewrite sends `/api/v1/*` requests to Render while keeping the
browser-facing URL on the Vercel origin. This allows the app's `SameSite=Strict`
refresh cookie to work across page reloads without relying on third-party
cookies. Keep `VITE_BASE_URI` set to `/api/v1` and set Render's `CORS_ORIGIN`
to the exact Vercel site origin. If the Render service URL changes, update the
rewrite destination and redeploy Vercel.

### Migrations and rollback

There is no standalone data-migration runner in the project yet. For a fresh
Atlas database, the app starts with empty collections and Mongoose manages the
declared models/indexes. Deployment does not copy local MongoDB data to Atlas.
If existing data must be moved or a future schema change transforms stored
documents, plan and test that migration separately; do not make a destructive
data change as part of an automatic deploy.

For an application-only rollback, use the previous successful deploy in the
Render service's Events page or promote the previous Vercel deployment. This
does not undo database changes. Keep database changes backward-compatible
across at least one app release and take a database backup before any
irreversible data migration.

## Health check

After the API starts, verify it with:

```bash
curl http://localhost:3000/health
```

The health check returns `200` when the database is connected and `503` when it is unavailable.

## Production operations

- Request fields are validated against endpoint allowlists. Passwords are hashed with bcrypt; task and project reads/writes are scoped to their authenticated owner. Login, registration, and refresh endpoints are rate limited, and CORS accepts only the configured frontend origin.
- Set `NODE_ENV=production`, `MONGODB_URI`, the exact frontend `CORS_ORIGIN`, and the two independent JWT secrets in the API host's secret manager. Keep the frontend and API on the same site when possible because the refresh cookie is `SameSite=Strict`.
- Enable managed MongoDB backups with retention and point-in-time recovery appropriate to the app's recovery-point and recovery-time objectives. Encrypt backups, restrict backup access, and test restoring into an isolated environment before launch and periodically afterward. Do not store database dumps in this repository.
- Verify the User email unique index and the `createdBy` indexes on projects and tasks exist in production. Ownerless legacy tasks are intentionally not assigned automatically.
- API errors use a consistent JSON response; unexpected failures do not expose internal messages. Logs are structured JSON written to stdout; request logs contain method, path, status, duration, and request ID, not request bodies or credentials. Capture stdout in the host's log service and alert on sustained 5xx responses.
- Authentication rate limits use an in-process store. If the API is scaled to multiple instances, configure a shared rate-limit store so limits apply across instances.
- Task/project list reads use lean queries and the project list/count run concurrently. Connection pool values remain at MongoDB driver's defaults until deployment size and measured concurrency justify tuning; monitor query latency and connection usage before changing them.
- If the hosting platform sits behind a reverse proxy, set Express proxy trust only to the topology documented by that host; incorrect proxy trust can undermine IP-based rate limiting.
