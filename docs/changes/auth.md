---
change_id: auth
date: 2026-11-29
status: in-progress
owners: [Alam, Bruno]
tags: [mobile, auth, navigation]
related_adrs: [ADR-0002]
openspec_change: openspec/changes/auth/
---

# Manager-only mobile sign-in

## Objective

Allow the sales manager to enter the mobile app with her portal credentials
and reopen it while her portal session is valid. Protect both manager
destinations, let her sign out, and return to sign-in when the session expires.

## Change made

- Added the auth service, form hook, accessible screen, and session feedback.
- Added a provider for native restoration, foreground checks and expiry. The
  existing HTTP client attaches the token to the configured DistriLux API.
- Moved the existing home and at-risk routes into the protected manager group
  built by S1-08 (PR #4, now in `develop`).
- Cleared form inputs after role denial and protected reconnection from dropping
  a retry while an offline validation is in flight.
- Final review: the manager group uses a stack without headers; a successful
  current-user answer that is not a user keeps the saved token; a retry says it
  is checking; sign-in and blocked-session errors are announced to screen
  readers without a live region; the feature barrel no longer exports what only
  tests used.
- S2-18: sign-out. The auth feature gained the revocation service (with its own
  three-second deadline), the sign-out hook and the “Sair” bar; the session
  provider gained `signOut`, which receives the revocation call so providers do
  not import a feature; the manager layout wraps its stack in the bar.

## Resulting behavior

- A manager signs in with the existing API, and the native app restores a valid
  token after closing and reopening. The application stores only the token.
- Other roles see “O app é exclusivo da gerência”. The fields are cleared and
  the returned token never reaches storage.
- Unauthenticated access to either manager destination redirects to `/login`.
  The authenticated home-to-list and back links keep their existing addresses.
- An expired session is cleared on API detection at startup, foreground entry,
  or an authenticated request. A late response from an old session cannot
  invalidate a newer session.
- When a saved token cannot be checked offline, the app shows the connection
  notice and retry. Already displayed numbers retain their original update time.
  No dashboard numbers are stored, so none are shown at startup.
- A successful validation answer that is not a user (an HTML page, an empty body,
  unrelated JSON) keeps the token: closed content stays closed with a retry, and
  an open session stays open. A role the app does not know still ends the session.
- Retrying a blocked validation shows “Verificando sua sessão…” until it settles.
- Sign-in errors and the blocked-session notice are announced once, and again
  when a new attempt ends in the same message.
- Returning from the at-risk list keeps the dashboard and its update time.
- The portal API ends a session after two hours without use (ADR-0001 of
  `pta-back`, `docs/adr/0001-session-strategy.md`). Any authenticated request,
  including the current-user check, renews it.
- “Sair” is available in a bar at the bottom of the dashboard and of the at-risk
  list. The stored token starts being erased at the tap, the API is asked to
  revoke the session, and sign-in appears when it answers or after three seconds,
  whatever the answer. The app stays at sign-in after a restart.
- While signing out the app shows “Saindo…” and ignores further taps.
- If the stored token cannot be deleted, it is overwritten with an empty value,
  which counts as no session.

## Impact

The form uses the shared portal login and current-user contract. The
`EXPO_PUBLIC_API_URL` must point to the DistriLux API for sign-in. Android and
iOS use the native SecureStore module and require a new distribution build.
Web session state lives in memory and is cleared after a page reload. The UI
uses the current shared tokens, with the v2 adaptation owned by the separate
design migration.

Sign-out uses the existing `POST /api/v1/auth/logout` contract and is
JavaScript only: no new native build, dependency, permission or `app.json`
change. The bar consumes the bottom safe-area inset and the screens above it
receive zero. `manager-home` and `churn-risk` were not edited.

Accepted residual risks of sign-out:

- If both deleting and overwriting the token fail while the API is unreachable,
  the token stays valid on the server until two idle hours pass, and the next
  app start would restore the session.
- With the API unreachable the server session lives until its idle limit,
  although the device no longer holds the token.
- The three-second limit covers only the API. The secure-storage calls have no
  deadline: if one never settles, the app stays on “Saindo…” with the button
  disabled until it is restarted.

Accessibility exception: the e-mail and password `TextInput`s have no
`accessibilityRole`. React Native has no role for a text field, and TalkBack
and VoiceOver already announce them as editable fields with their visible
labels. The other interactive elements keep an explicit role and label
(`AGENTS.md` §Code Review Rules).

## Validations executed

Gates run on 2026-11-29, after the final review fixes, on top of `develop`.

| Command or check          | Result                                                                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`       | Passed.                                                                                                                                        |
| `pnpm verify`             | Typecheck, lint, 26 suites and 273 Jest tests, 29 tooling tests, three strict OpenSpec changes and the skill checks passed.                    |
| `pnpm test:coverage -i`   | 273 tests passed, twice. Coverage: 95.72% statements, 92.13% branches, 93.69% functions, 97.78% lines.                                         |
| `pnpm build`              | Export passed.                                                                                                                                 |
| `pnpm run doctor`         | 20 of 21 checks. Doctor expects Expo `57.0.34`; `develop` pins `57.0.33`.                                                                      |
| Timeouts on a loaded host | The parallel `pnpm test:coverage` run had 5 tests exceed the 5 s limit, and one cold-cache run had 1. No assertion failed; serial runs passed. |

### Physical device

Final code (`b42b180`), 2026-11-29: Redmi Note 12S, Android 15, Expo Go 57.0.9.

- The manager session came back after closing and reopening the app.
- The seller was denied and both fields were empty without touching them
  (screenshot).
- The app restored the session without asking for the password after the API
  was unavailable and after it answered with an HTML maintenance page.
- After the session was invalidated, the app went to sign-in, and the Android
  back button did not reopen the old list.
- The update time stayed the same while navigating; TalkBack read the offline
  notice; the keyboard and the list were checked in light and dark schemes
  (they look the same until the v2 migration).

Earlier, Bruno tested commit `68c8677`, before the final review fixes
([report](https://github.com/citi-onboarding/pta-mobile-Equipe-Antonio/pull/5#issuecomment-7244168053)).

iPhone was not tested.

### Web, local API

Headless Edge against the DistriLux API (`develop`, `6a0e550`) on a disposable
database, on 2026-11-29.

- 390 px light and 1280 px dark: redirect to sign-in, empty-field error, wrong
  credentials, seller denial with empty fields, offline sign-in, manager
  sign-in, return from the list by button and by browser with the same update
  time, offline notice on the dashboard, session deleted while on the list, no
  content on browser back, direct link and reload asking for sign-in.
- 390 px dark and 1280 px light: redirect and empty-field error only.
- The app looks the same in both color schemes: the current tokens have no dark
  variant until the v2 migration.
- Not checked on web: the offline-restoration, unverified-session and retry
  screens (a reload drops the in-memory token; covered by Jest), keyboard focus
  after these fixes, and everything native.

### Red, Green and Refactor of the original work (later reproduction)

Reproduced on 2026-11-29, not recorded while the work was done: code of
`1cdcc44` with the tests, `package.json` and lockfile of `68c8677`.

```text
$ pnpm test -i
Test Suites: 10 failed, 15 passed, 25 total
Tests:       39 failed, 190 passed, 229 total
```

Failing suites: `configuration`, `login`, `use-login`, `session-provider`,
`client`, `secure-session`, `secure-session.web`, `churn-risk-navigation`,
`manager-login` and `manager-session`. Part of the failures are modules that did
not exist yet, not assertions.

During the work, the author recorded three failing authorization scenarios and 19
passing tests before the guard, 50 focused tests after Green and 52 after the
Gate 2 fixes. That Gate 2 review happened before the final review fixes.

### Final review fixes

Red:

```text
$ pnpm test -i
Test Suites: 4 failed, 22 passed, 26 total
Tests:       11 failed, 262 passed, 273 total
```

All by assertion: five provider cases (three unreadable answers, an open session,
the retry), the update time after going back, two sign-in announcements and three
session-feedback announcements. Two guards passed already, on purpose: an unknown
role ends the session, and an expired session drops the open list and starts
again at home.

Green:

```text
$ pnpm test -i
Test Suites: 26 passed, 26 total
Tests:       273 passed, 273 total
```

The first Green run had one cold-cache timeout (272 of 273); two reruns passed.

Refactor: no refactor needed.

## Related artifacts

- [Proposal](../../openspec/changes/auth/proposal.md)
- [Specification](../../openspec/changes/auth/specs/auth/spec.md)
- [Design](../../openspec/changes/auth/design.md)
- [Tasks](../../openspec/changes/auth/tasks.md)
- [ADR-0002](../adr/0002-mobile-manager-session.md)
- [S1-08 PR #4](https://github.com/citi-onboarding/pta-mobile-Equipe-Antonio/pull/4)

## Usage

Follow [the LAN configuration and physical-device steps](../../README.md#sign-in-from-a-physical-phone).
Use the portal API's host and port in `EXPO_PUBLIC_API_URL` and restart Expo
after changing the value.

## Implementation notes

The branch of S1-09 was rebased onto `develop` after S1-08 was merged. Not in
this change: a data cache to show the last numbers at startup, switching users,
“remember me”, and erasing cached numbers on sign-out (S2-19, which can build on
the provider's `signOut`).

Pending: “Sair” exists only in the confirmed manager area. The restoring,
offline and unverified-session screens have none, so a persistent failure while
validating a saved token still has no way out in the app.

The change is active in OpenSpec.
