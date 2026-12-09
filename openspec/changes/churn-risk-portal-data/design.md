## Context

See `proposal.md` for motivation and `specs/` for the user-visible contract. The HTTP client already attaches the manager session and maps transport failures. The churn-risk feature already validates and selects records; manager-home has an independent aggregate-reading path and encrypted versioned offline storage.

## Goals / Non-Goals

**Goals:** preserve the existing feature boundaries, validate the shared API summary once in `src/services`, keep customer validation in churn-risk, and make the home and list use the same server summary contract.

**Non-Goals:** cache customer rows, calculate risk on-device, or change session expiry and offline restoration policy.

## Decisions

- Put a shared Zod summary schema in `src/services/churn-risk/summary.ts`. This avoids importing one feature from another and gives both reads the same contract. Duplicating the schema in each feature was rejected because it could let counts or source drift.
- Select the real source at call time using `env.hasConfiguredApi`. A configured API failure remains an error; it never selects sample data. This preserves predictable tests and prevents fictional customers from appearing real.
- Adapt portal customer fields into the existing record validation shape, then use the existing selection and record-problem reporting. Keep server order and server counts; low band entries are omitted.
- Add a third independent request after the existing revenue and overdue requests. An invalid or failed risk response yields `risk: null` but does not fail those figures.
- Bump the stored record to version 3 and add only nullable risk aggregates (`high`, `medium`, `scoredOn`, `source`). Version 2 records are discarded. Customer details are never persisted. This deliberately extends the prior storage contract to support the user-approved offline home card.
- Use the existing token-driven `IndicatorCard`, status icon, connection hook, and calendar-date formatter. The offline list has no data surface; dropping connection aborts and invalidates any active response.
- No new dependency, native configuration, permission, route, or native build is needed.

## Risks / Trade-offs

- A risk request may take up to the HTTP client's 15-second timeout after the other two requests → accepted; risk failure is isolated and the delay is documented in the PR.
- Bumping storage version temporarily removes saved version 2 figures → accepted; the next successful home read writes version 3.
- Home and list are separate reads and can straddle a server recalculation → accepted; both use the server's counts and each shows its scoring date.
- A stored aggregate extends the prior offline payload → strictly limit it to the four approved fields, preserve expiry and erasure, and cover strict schema rejection in tests and ADR-0004.

## Migration Plan

No server or native migration is needed. Deploy the JavaScript update; version 2 local records are rejected and replaced after the next successful complete home reading. Rollback restores the previous app behavior; version 3 records are rejected by the previous version's strict parser and removed.

## Open Questions

None. The contract and offline-storage decision were confirmed on 2026-12-08.
