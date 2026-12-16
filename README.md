# Burhan Abdullah — Global Islamic Education Academy

Founder: Hamid Abdullah

Knowledge. Faith. Excellence.

## Local foundation

See [.env.example](.env.example) for required and optional variables. Shell settings take precedence. Keep .env private with mode 600. Native setup creates it automatically. For Docker, create it from the template only on a fresh setup, replace both passwords and match the application password in DATABASE_URL. Export NEXT_PUBLIC_API_ORIGIN separately for a custom web build. See [architecture, security and migration safeguards](docs/FOUNDATION.md).

Use Node 24.24.0 and pnpm 10.34.10 via Corepack. From the repository root run `pnpm install --frozen-lockfile`. The apps share the root toolchain. Shared source in packages covers transport contracts, health client, theme, environment validation and compiler/linter settings.

On a fresh local PostgreSQL 16 development instance with administrative socket access, run `bash infrastructure/native.sh` once. It creates the burhan_dev login and burhan_foundation database and writes an ignored owner-only .env. Stop on any name conflict. Never point migrations at a shared server. For an existing setup reuse the original .env.

Alternatively supply independent random hex POSTGRES_PASSWORD and APP_PASSWORD values and run `docker compose -f infrastructure/compose.yaml up -d`. Use the restricted burhan_dev login with APP_PASSWORD on 127.0.0.1 port 55432 for DATABASE_URL in .env. Initialization runs on a fresh volume only. Never use the administrator login for the application.

Run `pnpm generate`, `pnpm migrate` and `pnpm seed`. Review SQL before applying new migrations. Commit each forward migration under prisma/migrations with its schema update. The seed upserts one synthetic probe only on the local development target.

Start `pnpm api` and `pnpm web` in separate terminals. Visit http://localhost:3000 and http://127.0.0.1:3001/api/docs. The API supports PORT and WEB_ORIGIN. Set NEXT_PUBLIC_API_ORIGIN for the web build when changing API origins. Only local development is in scope.

| GET path             | Expected                       |
| -------------------- | ------------------------------ |
| /api/v1/health/live  | 200 while serving              |
| /api/v1/health/ready | 200 with schema, 503 otherwise |
| /api/docs-json       | OpenAPI specification          |

## Verification

Stop local app processes before browser tests. Keep PostgreSQL running. Playwright starts built apps on ports 3180 and 3001.

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm integration
pnpm build
pnpm exec playwright install chromium
pnpm e2e
pnpm audit
gitleaks git --redact
```

See AGENTS.md and docs/management for scope and review gates.

## A02 public website

Use [the A02 guide](docs/A02.md) for the route inventory, content boundaries, localization, local browser tests and review instructions. The public homepage is at / and the development readiness probe has moved to /foundation.

See [A03 local identity setup](docs/A03.md) before integration and browser testing.
