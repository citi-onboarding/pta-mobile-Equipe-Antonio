## Why

The sales manager needs to see contracts approaching or past their notice deadline and orders awaiting finance while away from the office. A counted shortcut on the manager home gives her a direct way to check the current server-provided notices and when they were obtained.

## What Changes

- Add a manager-only notices capability that reads `GET /api/v1/notices`, validates each item, and displays server-written titles and details with the read time.
- Add a counted home shortcut and a route to the notices list, with loading, empty, error, offline, sample-data, and rejected-item feedback.
- Use sample notices only when no API is configured; never substitute samples after a failed real request, and never persist notices on the device.
- Show the connection-required message and hide the list when offline; read again when connectivity returns.
- Keep the seller-name omission in waiting-finance notice text as a known S3-09 contract gap; do not compose or infer notice text in the app.

## Capabilities

### New Capabilities

- `notices`: Manager-facing retrieval, validation, presentation, refresh, and offline behavior for notices.

### Modified Capabilities

- None. The new notices shortcut is part of the notices capability; no existing capability spec is present to modify.

## Impact

- Affected code: new `src/features/notices/`, manager home composition, shared fetched-time utility, manager route, and route/test HTTP fixtures.
- API: consumes the S3-09 `GET /api/v1/notices` contract (`asOf`, ordered `notices` with `kind`, `title`, `detail`, `referenceDate`, and unused portal `link`). Depends on back PR #57 being merged for a live response; until then an API 404 is an error state.
- Navigation/deep links: adds `/notices` under the authenticated manager route group; direct entry without a session follows existing session handling.
- Environment/security/privacy: uses existing API configuration, HTTP client, and session; validates payloads; stores no notice data; sample data is visibly marked and used only when the API is unconfigured.
- Accessibility: announces loading, offline and resulting notice count; rows expose title and detail as one accessible item; shortcut has a button role and accessible name.
- Documentation: adds the `notices` OpenSpec capability and a change summary. No ADR is needed because the change is local and reversible.
- Ships as JavaScript only: no dependency, permission, app configuration, or native build change.
- Out of scope: push notifications, marking notices read, opening portal links, seller-name reconstruction, offline persistence, pull-to-refresh, and changing home metric refresh behavior.
