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

## Directive 005

- Sections 3–8 and 16 cover branding, page composition and navigation in apps/web/app, components and packages/design-tokens.
- Sections 9–15 cover discovery, profiles, pricing and previews in apps/web/content, route templates and client controls.
- Sections 17–19 cover locale cookies, local fonts, metadata, sitemap and robots. Public indexing remains disabled.
- Sections 20–25 map to tests/e2e/public.spec.ts, [review documentation](../A02.md) and actual captures in docs/evidence/a02.

- Directive 006 sections 4–16 map to [A03](../A03.md), prisma and apps/api/src/identity. Sections 13–18 map to apps/web, tests/unit/identity.test.ts, tests/integration/identity.test.ts and tests/e2e/identity.spec.ts. Sections 19–23 require independent PR review.
