## Context

The dashboard loads revenue and overdue totals as one pair. The authentication provider gates protected routes, binds HTTP expiry, and owns sign-out. Native session storage already uses SecureStore.

## Goals / Non-Goals

- Retain the complete aggregate pair and its original fetch instant across native restarts.
- Keep offline restoration limited to totals and retry. Preserve online manager navigation, sample risk behavior, and existing in-memory feedback.
- Exclude offline customer lists, background work, local expiry and dependency changes.

## Decisions

1. **D-A — Keep protected routes gated.** Compose a separate aggregate view for offline restoration with a saved token. No sample risk card, customer-list navigation or sign-out is exposed there. An offline deep link shows the same view.
2. **D-B — Follow server expiry.** Clear at sign-out or HTTP 401. Also clear when the role is rejected, startup finds no readable token, or a replacement sign-in begins. A replacement sign-in fails if clearing fails. Neither the snapshot age nor a local timer decides session expiry.
3. **D-C — Use the merged sign-out prerequisite.** Initial work used PR commit 2901af1 alongside S2-17 with approval. The published branch is based on develop at 1ada4a5, preserving the merged sign-out fallback and expiry feedback.
4. **D-D — Use the fetch instant.** Format the original timestamp in device local time with both date and padded time. Reuse aggregate cards and announce the dated notice once. Keep the stored week supplied by the API.
5. **D-E — Review the authentication change as high risk.** Antonio read the prompt before writing feature code, reviews and merges the PR. The manager approves the task.
6. **D-F — Use transport failure for dashboard fallback.** A confirmed dashboard can read the snapshot after an HttpError network failure without in-memory numbers, including timeouts and DNS failures. Keep retry feedback and retain the dated view through reconnection until a successful read replaces it. Never load it for 401, other HTTP failures, malformed responses or startup validation when the device reports online.

Persist one versioned strict aggregate record in native SecureStore with the device-only accessibility setting. Build it field by field at the storage boundary. On web use memory. No read timeout is added. Serialize operations, close the write gate synchronously when clearing and drop stale request tickets even if a new session later opens the gate. Token and snapshot cleanup settle independently for access termination. The storage service has no feature dependency.

## Risks / Trade-offs

- Previously fetched totals can be shown offline before the device learns of a remote revocation. The subsequent server 401 clears them.
- If native deletion and overwrite both fail, a snapshot may remain on disk. An offline restart can expose it only if the token also remains. A later sign-in blocks until cleanup succeeds.
- Plain storage and persisting complete API responses increase exposure. Local expiry guesses can hide useful figures before the server invalidates the session. Neither is included.
