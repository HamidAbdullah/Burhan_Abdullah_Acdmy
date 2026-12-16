# Future production migrations

No production migration is authorized or configured. The development wrapper must remain local.

1. Obtain explicit release approval and independent review of the immutable SQL, lock impact, compatibility and recovery plan.
2. Rehearse on isolated staging with synthetic data. Verify backup restoration and define abort criteria.
3. Use a separately reviewed release runner and configuration with an independently verified destination, protected secrets, TLS and time-limited migration privileges. Never reuse local credentials or seeds.
4. During the approved window, verify migration history, serialize deployment of reviewed migrations and capture redacted results.
5. Check schema, application readiness and data integrity. Stop on discrepancies, follow the approved recovery plan and record the outcome before resuming traffic.
