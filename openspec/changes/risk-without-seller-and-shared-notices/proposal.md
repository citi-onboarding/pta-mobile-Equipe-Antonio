## Why

The manager app disagrees with itself and with the portal in two places. A customer at risk without a seller is rejected by the app and listed by the portal, so the header says "3 alto" above two rows (S3-44-A1). The home shortcut and the notices list read the portal separately, so the list can show another number than the one just tapped (S3-44-A2).

## What Changes

- A portal churn-risk record whose seller is blank or `null` is listed under "Sem vendedor". Its group offers no message to a seller, and its row never says "Carteira de Sem vendedor".
- The notices list opens with the same reading the home shortcut counted, kept in memory for the authenticated manager session only. Retry, return to the foreground and reconnection read again.
- The four reads (`useChurnRisk`, `getChurnRisk`, `useNotices`, `getNotices`) get tests for their failure and lifecycle paths.

In scope: `src/features/churn-risk/`, `src/features/notices/`, the manager layout (provider mounting only) and their tests.

Out of scope: the portal, the server and its contract, authentication and session code, visual redesign and tokens, dependencies, native configuration, caching or persisting notices across sessions, when the home numbers are read, and the manual device script.

## Capabilities

### New Capabilities

The base requirements of these capabilities live in changes that are not archived yet, so `openspec/specs/` does not hold them and this change adds requirements with new names (see `design.md`).

- `churn-risk`: how a customer at risk without a seller is shown and announced.
- `churn-risk-record-validation`: the portal's blank or `null` seller is accepted and named "Sem vendedor".
- `notices`: the list opens with the reading the shortcut counted.

### Modified Capabilities

None in `openspec/specs/`.

## Impact

- Navigation and deep links: no new route. The manager layout mounts a notices provider around the authenticated stack. Opening `/notices` by address still reads.
- API contract: unchanged. `GET /api/v1/notices` is requested less often (not on opening the list after a successful shortcut read).
- Environment, dependencies, permissions: none. Ships as JavaScript only; no new native build.
- Security and privacy: the shared reading stays in memory, inside the authenticated tree, and disappears on sign-out or session expiry. Nothing new is written to device storage. The manager already sees every customer (RN-08).
- Accessibility: the "Sem vendedor" row is announced without the portfolio wording; no change to the notices announcements.
- Documentation: `docs/changes/risk-without-seller-and-shared-notices.md`.
