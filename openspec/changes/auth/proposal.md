## Why

The sales manager needs to open the DistriLux mobile app with her portal credentials and keep a valid session across native app restarts. The app must keep internal content behind the manager role and return to sign-in when the portal API reports that the session expired.

## What Changes

- Add manager-only sign-in with the shared DistriLux API. Display “O app é exclusivo da gerência” for any other valid role without retaining credentials or the rejected session.
- Persist the accepted token using native encrypted storage. Restore and validate it on launch, use it for authenticated requests to the configured API, and invalidate it on expiry.
- Protect the manager home and churn-risk list, including direct links and back navigation. Keep their current public paths, links and sample data.
- Show the offline notice and a retry during offline restoration. The app stores no dashboard numbers, so showing the last ones at startup waits for the data cache of a later change.
- Provide accessible Portuguese labels, loading and error feedback in the DistriLux visual system. Verify Android and web at two sizes in both system themes.
- Let the signed-in manager sign out from anywhere in the manager area. The stored token is erased at once, the portal API is asked to revoke the session with a wait of at most three seconds, and the app returns to sign-in, where it stays after a restart. If the token can be neither deleted nor overwritten, the app does not show sign-in: it closes manager content and offers to try again.

## Capabilities

### New Capabilities

- `auth`: manager-only mobile sign-in, secure session restoration and expiry, and access to manager content.

### Modified Capabilities

- None. The existing dashboard and churn-risk data behaviors stay intact.

## Impact

- **Navigation and deep links** — Add `/login` and protect `/` and `/churn-risk`. S1-08 supplies the latter route.
- **API and environment** — Use the existing `POST /api/v1/auth/login`, `GET /api/v1/auth/me` and `POST /api/v1/auth/logout` contract. Document the developer computer's LAN IP in `EXPO_PUBLIC_API_URL` for physical-device checks.
- **Security and privacy** — Persist only the accepted token on native platforms. Keep browser verification sessions in memory. Restrict automatic bearer headers to the configured API origin. The server owns expiry.
- **Accessibility and design** — Use the current mobile tokens and shared button on the S1-08 integration base, protect focus and safe areas, and expose form errors and connection status in text. The requester approved adapting the interface to v2 in the separate design migration.
- **Native build and documentation** — `expo-secure-store` requires a new native build. Sign-out is JavaScript only: no new native build, dependency, permission or `app.json` change. Update the setup guidance, record the cross-cutting decision in an ADR, and document actual verification in the change summary and PR.
- **Out of scope** — Portal or API changes, switching users, “remember me”, a confirmation before signing out, sign-out outside the confirmed manager area, erasing cached or stored numbers, a client-side idle timer, browser persistence, a new dashboard data cache, data-source or sample-data changes, and the separate shared token migration.
