## Why

Managers need the last completed dashboard figures and their fetch time when connectivity fails in the field (US-016).

## What Changes

- D-A: Show aggregate figures during offline restoration with a saved token. Protected content and navigation remain gated by session validation.
- D-B: Clear figures on sign-out or server-declared expiry. The offline view shows a snapshot only for less than 2 hours after the request that produced it, the API session idle limit, then hides and erases it without touching the token.
- D-C: Use the S2-18 sign-out flow as a prerequisite. The initial implementation used PR commit 2901af1 locally, by decision of the author (Alam). The PR targets develop after S2-18 landed at 1ada4a5.
- D-D: Use the dated notice “Sem conexão · números de 30/11 às 14h32”.
- D-E: Treat the change as high risk because it modifies the authentication gate. Antonio confirmed the high risk: he reviews the PR and approves the task in DocuData.
- D-F: Transport failures on the confirmed dashboard can use the snapshot even when connectivity reports online. Startup validation errors while online retain their current feedback.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `auth`: Offline restoration, allowed persisted data, and session cleanup.
- `manager-home`: Display the last complete aggregate readings when the network fails.

## Impact

Native storage uses the existing SecureStore dependency. Web storage is in memory. No client identifiers, credentials in the snapshot, customer lists, new permissions, configuration, or API changes are in scope. This ships as JavaScript only. Protected deep links remain gated. The dated notice is announced once for assistive technology. Update the affected specifications, change summary, and ADR. Background synchronization and offline customer lists are out of scope.
