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
  total, and the original fetch instant. Web keeps that record in page
  memory. An offline restart with a readable token may show those aggregates
  and retry while navigation, the customer list and sign-out remain behind
  validation.
- **D-B.** The server decides session expiry. There is no snapshot age limit,
  expiry timer, or storage-read timeout. Sign-out and HTTP 401 immediately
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
  round trip. No customer names, codes, or receivable details reach storage.
- SecureStore is already installed and no new native build is required.
- The current API and server-owned session lifetime remain the same.

### Negative

- A manager whose token was revoked remotely can still see the last totals
  while offline. The next server rejection clears them.
- Native storage can fail both deletion and overwrite. If token cleanup
  succeeds, an offline restart cannot expose the snapshot. A later sign-in
  requires successful erasure. If the token also survives both operations,
  an offline restart can still expose the old aggregates.
- Without a storage-read timeout, a stuck native read delays the recovery
  view. The pending view stays neutral, and a storage failure cannot hold
  back token cleanup or the move to sign-in.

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

### Expire the snapshot after a local interval

The API returns no deadline, a local timer cannot detect server revocation,
and the device clock can differ from the server. The view gives the manager
the fetch time and removes access when the server rejects the session.

### Rely exclusively on the operating system's connectivity flag

DNS, endpoint availability, and timeouts can prevent a dashboard reading
on a network that still reports online. The HTTP client's transport error
covers those failures while preserving the separate startup validation rule.

## References

- [ADR-0002: Centralize the mobile manager session](0002-mobile-manager-session.md)
- [S2-19 change summary](../changes/manager-home-offline-figures.md)
- [OpenSpec design](../../openspec/changes/manager-home-offline-figures/design.md)
