## Why

The manager leaves the app open on her phone. When she comes back the next day, the overview still shows yesterday's numbers with "atualizado às 18:40" and no date, as if they were today's, because nothing redraws the screen or reads the numbers again (US-002, US-016). This surfaces now because the overview shows real portal numbers since S2-17 and S2-19.

## What Changes

- When the app returns to the foreground, the overview is redrawn, so the update time names the day whenever the numbers were not obtained today.
- On that return, when the phone reports a connection, the app reads both portal numbers again; without a connection, or while the connection state is unknown, it keeps the numbers on screen and reads nothing.
- A return while a reading is already in progress does not start another one (decision D1 of task S2-30: only an in-progress reading counts, with no time window).
- An expired session found on return still leads to the sign-in screen, through the existing session rules.
- Non-goals: refreshing when the day changes while the app stays in the foreground; the offline screen shown before the session is confirmed; the churn-risk list; notifications (F17); any change to the API.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `manager-home`: adds the refresh on return to the app.

## Impact

- Code: `src/features/manager-home/hooks/use-manager-numbers.ts` and its tests; route tests under `test/__tests__/`.
- Navigation and deep links: none. API contract: none; the same two `GET /api/v1/sales-dashboard/...` readings. Environment: none.
- Security and privacy: no new data is stored on the device; a successful reading on return replaces the saved aggregate reading exactly as a pull to refresh does (S2-19). The session token stays where it is.
- Accessibility: the existing announcements are unchanged; the refresh indicator is the existing one.
- Native build: not needed. JavaScript only: no dependency, config plugin, permission or `app.json` change.
- Documentation: `docs/changes/manager-home-return-refresh.md` and the index in `docs/changes/README.md`.
