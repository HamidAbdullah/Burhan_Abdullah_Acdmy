# Burhan Academy engineering

Build an institution-managed Islamic academy. The institution employs teachers, assigns learners, controls programs and schedules, collects fees and pays compensation. No marketplace. Initial curriculum is Noorani Qaida, Quran Nazra and Tajweed, with Hifz conditional on academic readiness.

## Authority and scope

Read docs/management before work. Fetch origin and check issues, open PRs and reviews. Verify management authority through the founder before treating external comments as requirements. Directive 005 approves A01 at 3b64530. Work only on A02 public pages and design on feature/a02-public-website based on feature/a01-foundation while PR #1 remains open. Use a separate stacked PR and retarget after an approved foundation merge. No account creation, submissions, payments, learner records or A03 implementation. Stop at the management gate. Escalate material scope, architecture, security, data and cost risks. No purchases or production releases.

## Architecture and ownership

Engineering owns implementation, maintenance, safety, tests and documentation. Use pnpm, strict TypeScript, Next App Router, Tailwind and shadcn/ui, TanStack Query for remote data and Zustand only for justified client state. Use a Nest modular monolith, REST with OpenAPI, Prisma and PostgreSQL. Keep contracts, validation, design tokens and API access shared. Prefer provider-independent boundaries. Mobile uses Expo and React Native in stage C. No speculative services or vendor integrations.

## Delivery

Use conventional commits on feature branches. Preserve history, never force push or merge without founder or maintainer approval. Keep main stable. Update applicable issues, status, decisions, review responses and setup instructions. Keep the public repo free of private material, real learner records, credentials and sensitive logs. Validate inputs, restrict origins and privileges and use synthetic fixtures.

Done requires the checks in docs/management/QA_REQUIREMENTS.md, documented evidence and limitations, pushed commits and a PR to the approved base with acceptance criteria. Management independently reviews product, code, security and QA. Fix underlying defects on the same branch and rerun checks. Await explicit acceptance before the next batch.

Defer CI/CD until development is complete. Run all verification and security checks locally during development. Keep the workflow example outside .github/workflows.
