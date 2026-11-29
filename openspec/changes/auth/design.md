## Context

The mobile app uses Expo Router, the existing `AppProviders` tree, and a central HTTP client that accepts relative or absolute requests. S1-03 and S1-08 (PR #4) are in `develop`, and this change is built on top of them. The S1-01 contract in the sibling backend's `openapi.json` exposes login and current-user validation. PRD US-016 supplies the manager restriction and offline expectations, US-001 supplies the shared credentials feedback, and §8 defines the eight-hour idle policy.

## Goals / Non-Goals

- Centralize active-session state while keeping auth presentation, native storage and transport within their existing layer boundaries.
- Keep the same paths, content, connection feedback and back behavior for the existing manager features.
- A new persistent business-data cache, shared token migration, and changes to the portal or API are outside this change.

## Decisions

1. **Use the shared auth contract.** The feature service posts `{ email, password }` to `/api/v1/auth/login`, validates `{ token, user: { id, email, role } }` at runtime and lets only `MANAGER` establish an app session. Use `useLogin`-style screen state under `src/features/auth/hooks/`, presentation under `components/`, and expose the public UI via the barrel. A dedicated backend login route would duplicate the shared credentials flow and is outside the agreed contract. Authentication requires an explicit EXPO_PUBLIC_API_URL. The HTTP client retains its demo default for non-auth callers.
2. **Keep native storage below the feature.** Install the Expo SDK-compatible `expo-secure-store` with `pnpm exec expo install expo-secure-store`, verify the exact version pin, and use `src/services/storage/secure-session.ts` to persist the opaque token alone. Use an in-memory web implementation for local verification. Plain device or browser storage would expose a reusable credential. The native addition requires a new build. No biometric prompt or new permission is required.
3. **Validate before granting access.** Compose `src/providers/session-provider.tsx` inside `AppProviders`. Distinguish restoring, offline restoration, authenticated and unauthenticated states. Validate a saved token against `GET /api/v1/auth/me` at launch and on foreground entry, and revalidate on restored connectivity or deliberate retry when blocked. Do not use a client countdown or periodic polling. The API does not expose an expiry timestamp and successful current-user checks renew the server idle deadline.
4. **Tie HTTP invalidation to the issuing session.** Add scoped authorization in `src/services/http/`; keep a public sign-in path and preserve existing request construction and errors. Attach the token automatically only on authenticated requests to the configured API origin. The validation request uses the candidate token before it becomes active. A 401 from the current authenticated request clears the matching session. Late responses cannot clear a newer session, and network errors and login 401 keep their own handling. Avoid dependencies from transport to feature, provider or router. Adding headers call by call would make session behavior inconsistent.
5. **Expose only navigation state to routing.** Place `/login` at `src/app/login.tsx`; move the home and the actual S1-08 route under `src/app/(manager)/` with a guarded layout. Preserve `/`, `/churn-risk`, the risk-card link and the fallback to home. During cold-start offline restoration the app shows the notice and retry and keeps manager content closed: it stores no dashboard snapshot, and the sample source would stamp a fresh time on a new read. Showing the last numbers (US-016) belongs to the change that adds the data cache. The manager group uses a stack without headers, so home stays mounted under the list.
6. **Use the current mobile tokens for the local integration.** The requester approved using the PR #4 tokens while the v2 migration remains separate. Reuse the shared `Button`, `background` and `surface` for containers, `brand.dark` for the input border, `ink` and `ink.muted` for text, and `danger` for errors. Use the existing Barlow roles, visible labels, safe-area insets and text feedback. Keep the presentation ready to adopt the shared v2 colors and typography when the migration lands.
7. **Speak errors the way the manager home does.** The sign-in error and the blocked-session title are announced with `AccessibilityInfo.announceForAccessibility` and carry no live region, so a screen reader does not read them twice (manager-home design D7). The `alert` role stays for the web, where the announcement call does nothing. Each sign-in attempt announces its error again, even when the text did not change.

8. **Keep the current-user check in `src/services/session`.** `getCurrentRole` (the `GET /api/v1/auth/me` call) and `readPortalRole` live in `src/services/session/current-user.ts`, not in `features/auth/services`. The session provider in `src/providers/` validates a saved token at launch, on foreground entry and on retry, and providers must not import a feature (`docs/architecture/overview.md`). The auth feature reuses the same reader after login, so both paths decide roles the same way. Moving the code into the feature would make the provider depend on the feature or duplicate the role list.

## Risks / Trade-offs

- A failed save or a slow validation response can reveal a protected destination early. Keep active state unpublished until acceptance and test delayed writes and navigation.
- A failed native deletion can leave stale bytes on device. Clear in-memory access immediately, handle the deletion error and revalidate on every cold start before granting protected access.
- A manager who opens the app offline sees no numbers until the connection returns. Accepted while the numbers are samples; the data cache is a later change.
- The shared HTTP client supports absolute addresses and multiple callers. Check the destination origin and bind unauthorized responses to the session that issued them.
- Real navigation was verified on top of `develop`, which already contains S1-08. The separate migration owns the v2 presentation.

## Migration Plan

Build a fresh native binary with SecureStore after the changes are integrated. Existing devices without a saved token start at sign-in. Set a physical device's development API URL to the computer's LAN IP and the actual API port. Record the session and routing decision in an ADR during closure and the actual tests and platform checks in the change summary and PR.
