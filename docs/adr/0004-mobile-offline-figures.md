---
title: ADR-0004
status: proposed
date: 2026-12-04
owners: [Alam Guilherme Tavares Menezes]
tags: [mobile, auth, storage, privacy]
supersedes: null
superseded_by: null
---

# 0004: Retain manager aggregates for offline restoration

## Context

The manager uses the app where connectivity is intermittent. US-016 requires
the last real figures with their original fetch time. ADR-0002 establishes the
server as the authority for the manager's session and gates the dashboard
and customer list behind validation. Offline startup cannot obtain that
validation. The app needs a small recovery view whose data and actions fit
that constraint.

## Decision

- **D-A.** Android and iOS retain one versioned record under a distinct
  Expo SecureStore key with `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. The record
  contains only the server-reported closed-week start and end, the current
  and previous revenue in integer cents, the overdue customer count and
  total, the high and medium churn-risk counts, the risk scoring date and
  source, the original fetch instant, and the session activity instant
  (taken just before the request that produced the reading). It never
  contains customer names, codes, or risk records. Web keeps that record in
  page memory. An offline restart with a readable token may show those
  aggregates and retry while navigation, the customer list and sign-out
  remain behind validation. The risk aggregates are the narrow extension
  that task S3-08 asks for (the home screen keeps the last stored numbers
  with their date when offline); they identify no customer and use the same
  expiry and erasure rules.
- **D-B.** The server decides session expiry, and the offline view shows a
  reading for no more than 2 hours after the last accepted request, measured
  by the device clock (see Negative for the clock and revocation cases). The
  S2-19 task forbids figures after sign-out or after the
  session expires. The API session ends after 2 hours without an accepted
  request (`SESSION_TTL_HOURS`, ADR-0001 and `deploy.md` in the API
  repository), and every saved reading came from an accepted request, so the
  session is alive at least until the session activity instant plus 2 hours.
  The offline view, which opens without validating the token, shows a reading
  only before that limit (`OFFLINE_FIGURES_MAX_AGE_MS`). At the limit, or when
  the activity instant is later than the device clock, the reading is hidden
  and erased. A timer enforces the limit while the view is open, and a return
  to the foreground reads the record again. This is not a client session
  timer (S1-09): the token, the session status and the validated dashboard
  are untouched, and the dashboard fallback in D-F reads without the limit
  because its token was just validated. If the API changes
  `SESSION_TTL_HOURS`, the app constant changes with it. There is no
  storage-read timeout. Sign-out and HTTP 401 immediately
  close the write gate and start erasure. A rejected manager role, startup
  without a readable token, and replacement sign-in also clear old figures.
  A new sign-in requires successful cleanup before storing its token.
  Erasure first deletes the record, then tries to overwrite it with an empty
  value if deletion fails. Token removal and return to login proceed
  independently.
- **D-F.** On a confirmed dashboard, any transport-level failure, including
  a timeout while the operating system reports connectivity, can use the
  saved reading when no complete pair is already in memory. Startup
  validation errors while the device reports online keep figures hidden.
  The notice displays the original local date and time.

The store builds the record field by field and validates a strict versioned
schema on read. Serialized operations and tickets taken before each request
prevent a late result from writing across erasure, including when a newer
session opens the gate.

## Consequences

### Positive

- Managers can recover the most recent complete totals without a network
  round trip, including the last high and medium risk counts. No customer
  names, codes, risk records, or receivable details reach storage.
- SecureStore is already installed and no new native build is required.
- The current API and server-owned session lifetime remain the same.

### Negative

- A manager whose token was revoked remotely, or whose session expired
  because the API's limit is shorter than the app constant, can still see
  the last totals and risk aggregates while offline, for at most 2 hours
  after the last accepted request. The next server rejection clears them.
- Version 2 records do not include risk aggregates and are rejected by the
  version 3 strict schema. The next successful home reading replaces them.
  Offline startup therefore has no risk card until a version 3 reading exists.
- Both instants come from the device clock, so a steady offset cancels out.
  Moving the clock back after a reading extends the offline window by the
  same amount, and moving it forward shortens it. A reading dated after the
  device clock is discarded.
- The offline view offers no sign-out (Antonio's decision, 06/12/2026). Sign-out
  needs the session validated first; the 2-hour limit bounds what an unattended
  phone shows.
- Native storage can fail both deletion and overwrite. If token cleanup
  succeeds, an offline restart cannot expose the snapshot. A later sign-in
  requires successful erasure. If the token also survives both operations,
  an offline restart can still expose the old aggregates.
- Without a storage-read timeout, a stuck native read delays the recovery
  view. The pending view stays neutral, and a storage failure cannot hold
  back token cleanup or the move to sign-in.
- A new sign-in waits for the old figures to be erased. If a native
  SecureStore call never settles, that sign-in stays pending.

## Alternatives considered

### Persist full API responses or use ordinary device and browser storage

Full responses include identifiable customer data that recovery does not need.
Ordinary storage makes the business aggregates less protected than the
existing device-only SecureStore boundary. In-memory web storage avoids
leaving business figures after a browser reload.

### Open the manager area with an offline token

An offline token is insufficient to validate the current role. Access to
the customer list and manager navigation would exceed the display needs of
US-016. Requiring validation before any offline view would also remove the
last totals when they are needed most.

### No age limit on the offline view

The first version left expiry entirely to the server, because the API returns
no deadline and the device clock can differ from the server. Without a
network the server never answers, so a phone picked up days later would show
totals from a session that had long expired, which the task forbids. The
session's lower bound is known (an accepted request plus the idle limit), so
the limit is conservative: it can hide figures early, never late.

### Rely exclusively on the operating system's connectivity flag

DNS, endpoint availability, and timeouts can prevent a dashboard reading
on a network that still reports online. The HTTP client's transport error
covers those failures while preserving the separate startup validation rule.

### Persist no risk aggregate

This would keep the old storage shape, but the offline home card would either
disappear or show a made-up count while the other saved figures remain
available. The S3-08 extension stores only four non-identifying summary
fields and follows the existing lifetime and erasure rules.

## References

- [ADR-0002: Centralize the mobile manager session](0002-mobile-manager-session.md)
- [S2-19 change summary](../changes/manager-home-offline-figures.md)
- [OpenSpec design](../../openspec/changes/manager-home-offline-figures/design.md)
- [S3-08 change summary](../changes/churn-risk-portal-data.md)
- [S3-08 OpenSpec design](../../openspec/changes/churn-risk-portal-data/design.md)
