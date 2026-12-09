## Context

See `proposal.md` for motivation. The app already has a manager-only route group, an HTTP client with session handling, an online-state hook, a `churn-risk` feature with per-record Zod validation and a FlatList screen, and a manager-home indicator card. The API response has no stable notice id; its `link` targets the web portal and is outside this interaction.

## Goals / Non-Goals

**Goals:** Keep notices isolated as a feature, validate the response at its boundary, discard in-flight results after connectivity is lost, and refresh only while the relevant route is active. Keep shared fetched-time formatting outside feature boundaries.

**Non-Goals:** Persisting notices, composing or translating server text, linking to portal paths, changing authentication or HTTP behavior, or changing the existing home metrics refresh policy.

## Decisions

- Parse the envelope strictly and each notice independently. Valid rows retain server order; unsupported kinds and malformed fields are excluded and counted. This preserves useful notices when one future server kind appears, unlike rejecting the entire array.
- Use the existing `httpClient`, session, `useIsOnline`, and `AppState` patterns. When API configuration is absent, parse clearly fictional sample data using the same schema; when a configured request fails, show the error and never fall back to samples. This keeps development useful without confusing sample and live data.
- Keep screen state in a feature hook, presentation in a FlatList screen, and route composition in `src/app/(manager)`. Expose only `NoticesScreen` and `NoticesShortcut` through the feature barrel. Since payload items have no id and the list is replaced as a whole, use kind plus position as the row key.
- Move `describeUpdateTime` to `src/shared/utils` so both manager home and notices can use it without importing one feature from another. Leave manager-home-only `describeFetchedTime` in place.
- Add `noticesShortcut` as an optional node to the manager-home composition and provide it from the manager route only while home is focused. Make the test HTTP queue URL-based so the additional request does not reorder unrelated endpoint responses.
- Use the existing `cardClassName`, `Button`, `StatusChip`, and `StatusIcon`; map overdue notices to the `bad` status and other kinds to `warn`, always with icon and text. Use existing DistriLux tokens (`surface-raised`, `line`, `ink`, `ink-muted`, `warn`, `bad`, and their background pairs), Barlow for body text and Saira for headings/labels. No new token or native dependency is needed.
- No ADR is applicable: the choices are local, reversible, and introduce no cross-cutting convention.

## Risks / Trade-offs

- The S3-09 endpoint may not yet exist on the deployed API → show the normal error and retry action until back PR #57 is merged.
- A late request could restore hidden information after disconnection → abort it and ignore any result once the offline state is observed.
- Server notice text for a waiting order omits the seller required by US-017 → preserve server text and record the contract gap in the PR; do not infer the seller client-side.
- Adding a home read affects existing route tests → provide endpoint-specific mock responses and adjust only the expected notice request counts.

## Migration Plan

No data migration or native build is required. Deploy after back PR #57 is merged. Rollback consists of reverting the JavaScript change; no stored notice data requires cleanup.

## Open Questions

None.
