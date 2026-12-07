---
title: ADR-0002
status: accepted
date: 2026-11-28
owners: []
tags: [mobile, auth, security]
supersedes: null
superseded_by: null
---

# 0002: Centralize the mobile manager session

## Context

The mobile app uses the same sign-in API as the portal, which issues opaque
tokens for several roles. The app is restricted to the sales manager. The
home and at-risk list share that restriction and must keep their existing links.
The API renews the idle deadline on current-user validation and does not send
the expiry time to the client.

## Decision

Use the portal's role in the validated login and current-user responses. A
single app provider owns the confirmed session and publishes access state to
navigation. Persist only the accepted token in SecureStore on Android and iOS,
and keep the browser token in memory. The HTTP client attaches it to the
configured DistriLux API, with public login excluded.

Recheck a saved token at startup and on foreground entry. Close protected
navigation when the API rejects the current session, including during an
authenticated request. Keep transient connectivity failures recoverable.
Requests and invalidation are associated with the specific session that issued
them, so an old response cannot close newer access.

## Consequences

### Positive

- One access decision applies to the home and at-risk list, including deep links.
- A manager can reopen the native app while the server session remains valid.
- Tokens stay outside JavaScript persistence and browser storage.

### Negative

- SecureStore requires a new native build for distribution.
- Cold-start validation depends on connectivity. The current sample data source
  has no historical snapshot to show at cold start. In a running session the
  dashboard keeps already displayed numbers and their original timestamp.
- Expiry is detected on startup, foreground entry or an authenticated request.

## Alternatives considered

### Persist the token in general-purpose storage

General-purpose storage would retain a reusable credential on the device or
browser without the protections of the native key store.

### Let individual screens restore and check access

Independent checks would duplicate role and expiry handling and make deep-link
behavior depend on which feature opens first.

### Predict expiry in the app

A local timer would infer a deadline from an opaque token without accounting
for the server's idle-session renewal.

## References

- [S1-09 proposal](../../openspec/changes/auth/proposal.md)
- [Session design](../../openspec/changes/auth/design.md)
- [Change summary](../changes/auth.md)

- [ADR-0004: Offline aggregate figures](0004-mobile-offline-figures.md) records the scope added in S2-19.
