## Context

The dashboard loads revenue and overdue totals as one pair. The authentication provider gates protected routes, binds HTTP expiry, and owns sign-out. Native session storage already uses SecureStore.

## Goals / Non-Goals

- Retain the complete aggregate pair and its original fetch instant across native restarts.
- Keep offline restoration limited to totals and retry. Preserve online manager navigation, sample risk behavior, and existing in-memory feedback.
- Never show saved figures offline after the API session may have expired (S2-19 task).
- Exclude offline customer lists, background work, a client session timer and dependency changes.

## Decisions

1. **D-A — Keep protected routes gated.** Compose a separate aggregate view for offline restoration with a saved token. No sample risk card, customer-list navigation or sign-out is exposed there. An offline deep link shows the same view.
2. **D-B — Follow server expiry.** Clear at sign-out or HTTP 401. Also clear when the role is rejected, startup finds no readable token, or a replacement sign-in begins. A replacement sign-in fails if clearing fails. The offline view, which opens without validation, shows a reading only for less than 2 hours after the request that produced it: the API session idle limit (`SESSION_TTL_HOURS`, ADR-0001 in the API repository). The record keeps `sessionActiveAt`, taken before that request, and moves to format version 2. At the limit, or when `sessionActiveAt` is later than the device clock, the reading is hidden and erased; a timer covers the open view and a foreground entry reads again. Only the figures are affected: the token, the session status and the validated dashboard fallback (D-F) are not, so this is not a client session timer (S1-09).
3. **D-C — Use the merged sign-out prerequisite.** Initial work used PR commit 2901af1 alongside S2-17; the author (Alam) decided to do so. The published branch is based on develop at 1ada4a5, preserving the merged sign-out fallback and expiry feedback.
4. **D-D — Use the fetch instant.** Format the original timestamp in device local time with both date and padded time. Reuse aggregate cards and announce the dated notice once. Keep the stored week supplied by the API.
5. **D-E — Review the authentication change as high risk.** Antonio confirmed the high risk on 06/12/2026: he reviews the PR and approves the task in DocuData. The review corrections were made by Antonio's session at his request.
6. **D-F — Use transport failure for dashboard fallback.** A confirmed dashboard can read the snapshot after an HttpError network failure without in-memory numbers, including timeouts and DNS failures. Keep retry feedback and retain the dated view through reconnection until a successful read replaces it. Never load it for 401, other HTTP failures, malformed responses or startup validation when the device reports online.

Persist one versioned strict aggregate record in native SecureStore with the device-only accessibility setting. Build it field by field at the storage boundary. On web use memory. No read timeout is added. Serialize operations, close the write gate synchronously when clearing and drop stale request tickets even if a new session later opens the gate. Token and snapshot cleanup settle independently for access termination. The storage service has no feature dependency.

## Risks / Trade-offs

- Previously fetched totals can be shown offline before the device learns of a remote revocation, for at most 2 hours after the last accepted request. The subsequent server 401 clears them.
- Moving the device clock back after a reading extends that window; the API limit is configurable, so the app constant must follow `SESSION_TTL_HOURS`.
- The offline view has no sign-out (accepted by Antonio on 06/12/2026), and a stuck SecureStore call can leave a new sign-in pending while it erases old figures.
- If native deletion and overwrite both fail, a snapshot may remain on disk. An offline restart can expose it only if the token also remains. A later sign-in blocks until cleanup succeeds.
- Plain storage and persisting complete API responses increase exposure and are not included. The 2-hour limit can hide useful figures slightly before the server invalidates the session, never after.
