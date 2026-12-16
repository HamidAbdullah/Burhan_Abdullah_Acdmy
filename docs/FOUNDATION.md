# A01 engineering reference

## Architecture

The Next.js App Router serves the development page. Its client component uses TanStack Query and packages/api-client to request readiness on demand. Shared contracts define the health route and response. Design tokens feed Tailwind and the shadcn/ui button. The NestJS modular monolith owns persistence. A health controller queries PostgreSQL through the Prisma adapter. Only the API receives database credentials. Shared validation and tooling live under packages.

## API and security

See the [local URLs and endpoint table](../README.md#local-foundation). GET /api/docs serves Swagger UI. Successful probes return HTTP 200 with `{"status":"ok"}`. A query failure returns HTTP 503 with status unavailable, statusCode and requestId. Liveness remains independent of the database. Use x-request-id to match a response to the structured method and status log.

Health endpoints are unauthenticated development diagnostics. The API binds to loopback, uses Helmet, permits a configured browser origin and rejects unexpected DTO fields. CORS does not authenticate callers. Keep secrets out of logs, screenshots and public environment variables. Never commit .env or real records. Use the [local verification commands](../README.md#verification) and investigate any dependency or secret finding before approval.

## Database design and isolation

Migration 0001_foundation creates Foundation with a single text primary key named id. The synthetic-probe upsert exercises connectivity and repeatability without learner data. Prisma maintains migration history. The development role has schema creation rights for migrations and no cluster administration privileges.

Use only `pnpm migrate` from the repository root. Review migration SQL before execution. The wrapper checks the original URL before launching the local Prisma CLI with fixed arguments. The project Prisma config checks it again. Seed and integration tests share the same guard.

- Use postgres or postgresql, user burhan_dev, a nonempty URL-safe password and database burhan_foundation.
- Use 127.0.0.1 or localhost (normalized to IPv4 loopback for migrations) with explicit port 5432 for native development or 55432 for Compose. No connection options or fragments.
- Leave NODE_ENV unset or use development or test. Stop on rejection. Verify the intended local service and credentials. Do not tunnel these ports to remote databases.
- Production requires a [separate release procedure](PRODUCTION_MIGRATIONS.md).
