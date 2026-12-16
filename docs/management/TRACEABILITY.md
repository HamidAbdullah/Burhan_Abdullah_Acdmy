# A01 review map

| Requirement            | Implementation                                                           | Verification                                    |
| ---------------------- | ------------------------------------------------------------------------ | ----------------------------------------------- |
| A01.1 repository       | README and main history                                                  | Accepted root 349b643                           |
| A01.2, A01.6 workspace | pnpm-workspace.yaml, packages                                            | Frozen install, typecheck, lint                 |
| A01.3 web              | apps/web                                                                 | Next build, tests/e2e and docs/evidence         |
| A01.4 API              | apps/api                                                                 | tests/integration/api.test.ts and OpenAPI       |
| A01.5 database         | infrastructure and prisma                                                | Native migration, repeated seed and readiness   |
| A01.7 security         | Local audit and Gitleaks, inactive workflow example                      | CI/CD deferred by founder                       |
| A01.8 delivery         | AGENTS.md, README and management records                                 | PR #1 and independent review                    |
| FIX-001                | prisma/migrate.ts, prisma.config.ts and shared validation                | tests/unit/migrate.test.ts, native migration    |
| FIX-002                | .env.example and README                                                  | Check .env is ignored and template tracked      |
| FIX-003                | [Engineering reference](../FOUNDATION.md), management records and README | Review links and public content                 |
| FIX-004                | [QA checklist](QA_REQUIREMENTS.md)                                       | PR #1 records commands, statuses and tested SHA |
