# Review checklist

Run the README sequence locally from a clean checkout. Require frozen dependencies, format, lint, strict types, Jest, migrated PostgreSQL integration, both builds, Playwright, dependency audit and redacted secret scanning. Verify 200 live, 200 ready with schema and 503 ready without connectivity, correlation IDs, CORS and headers. Inspect screenshots at 390 and 1440 pixels and verify the OpenAPI document. Record failures and distinguish configuration validation from runtime verification. Review data isolation and public content before acceptance.

Follow README setup first. Run the migration again and seed twice. Confirm one synthetic-probe record and no pending migrations. Run the verification commands in order. For installed Chrome use `PW_CHANNEL=chrome pnpm e2e`. Verify the migration suite rejects unauthorized inputs before process execution. Capture exit codes, suite counts, limitations and the tested commit on the PR.

For A02 use the [public review guide](../A02.md). Verify every public link, responsive layouts, language switching, keyboard interactions, contrast and privacy of both previews. Compare actual screenshots and local browser measurements separately from production targets.

## A03

Start the [local emulator](../A03.md) before integration and browser tests. Check denied access, concurrent invites, audit safety, session revocation and RTL forms. No live credentials.
