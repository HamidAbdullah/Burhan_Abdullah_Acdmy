# Decisions

- Use a single pnpm lockfile and project Node pin. Keep framework code inside apps.
- Use PostgreSQL 16 natively while the container engine is unavailable. Restrict DDL to the dedicated development schema. The Foundation table verifies migration and seed behavior without introducing institutional entities.
- The web probe is manual. Liveness is independent of persistence. Readiness requires an accessible migrated table.
- Defer authentication, storage, payments, video, hosting and external providers pending approval.
- Founder update for PR #1 defers CI/CD until development is complete. Preserve the unverified workflow in infrastructure/quality.yml.example for later review.

- A03 uses the isolated demo Auth emulator and PostgreSQL authorization. See [decision and ERD](../A03.md).
