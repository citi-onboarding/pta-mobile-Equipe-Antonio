---
change_id: auth
date: 2026-12-02
status: in-progress
owners: [Alam, Bruno]
tags: [mobile, auth, navigation]
related_adrs: [ADR-0002]
openspec_change: openspec/changes/auth/
---

# Manager-only mobile sign-in and sign-out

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
- S2-18 pull request review: a sign-out that can neither delete nor overwrite
  the token no longer ends at sign-in. The provider gained the
  `sign-out-failed` status, unauthorized answers wait for the erase outcome
  while a sign-out is pending or failed, and both routes show the new
  `SignOutFailed` notice.

## Resulting behavior

- A manager signs in with the existing API, and the native app restores a valid
  token after closing and reopening. Native storage holds the token and, under S2-19, the latest aggregate reading.
- Other roles see “O app é exclusivo da gerência”. The fields are cleared and
  the returned token never reaches storage.
- Unauthenticated access to either manager destination redirects to `/login`.
  The authenticated home-to-list and back links keep their existing addresses.
- An expired session is cleared on API detection at startup, foreground entry,
  or an authenticated request. Under S2-19, expiry also clears the saved figures. A late response from an old session cannot
  invalidate a newer session.
- When a saved token cannot be checked offline, the app shows the connection
  notice and retry. Already displayed numbers retain their original update time.
  Under S2-19, offline startup with a token can show the stored aggregates with their original fetch time for up to 2 hours after the last accepted request while protected content remains closed.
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
  whatever the answer, once the token is off the device. The app stays at sign-in
  after a restart.
- While signing out the app shows “Saindo…” and ignores further taps.
- Signing out never shows “Sessão vencida. Entre novamente.”, even when the
  logout or another request answers 401 meanwhile
  (`test/__tests__/manager-sign-out.test.tsx` and
  `src/providers/__tests__/session-provider.test.tsx`).
- If the stored token cannot be deleted, it is overwritten with an empty value,
  which counts as no session.
- If both fail, sign-in is not shown: manager content closes and the app says
  “Não foi possível apagar o acesso salvo neste aparelho” with “Tentar
  novamente”, which repeats the erase and the revocation. A 401 or a non-manager
  role reported meanwhile does not lead to sign-in either.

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

Accepted residual risks of sign-out. On 2026-12-02 Bruno confirmed that Antonio
read the amended plan and that Kaio and Antonio approved the behavior of the
failure notice and the first two risks:

- If both deleting and overwriting the token fail, the API does not revoke it
  and the app is closed on the failure notice, the token stays on the device:
  the next start restores the session while the server accepts it (until two
  idle hours pass), or keeps content closed while the API is unreachable.
- If the API did revoke it but the storage keeps failing and the app restarts,
  startup gets 401 and shows sign-in through the existing expiry path, which
  ignores a failed delete: a dead token may remain stored.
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

### Sign-out that cannot remove the token (S2-18 review)

Gates run on 2026-12-02 with Node 24 and pnpm 10.24.0, at `9923bd1`, with
`develop` still at `cc526f9`. `pnpm verify` was run as its separate parts with
serial Jest.

| Command                          | Result                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile` | Exit 0.                                                                                     |
| `pnpm format:check`              | Exit 0.                                                                                     |
| `pnpm typecheck`                 | Exit 0.                                                                                     |
| `pnpm lint`                      | Exit 0.                                                                                     |
| `pnpm exec jest -i`              | `Test Suites: 39 passed, 39 total` · `Tests: 392 passed, 392 total`                         |
| `pnpm test:tooling`              | `pass 29` · `fail 0`                                                                        |
| `pnpm spec:validate`             | `Totals: 4 passed, 0 failed (4 items)`                                                      |
| `pnpm skills:check`              | Exit 0.                                                                                     |
| `pnpm exec jest -i --coverage`   | 392 passed. All files: 96.77% statements, 92.91% branches, 95.1% functions, 98.03% lines.   |
| `pnpm build --max-workers 2`     | `Exported: dist`                                                                            |
| `pnpm run doctor`                | Failed, 19/20, with the same three Expo patch mismatches as before; dependencies unchanged. |

The search of the old session length printed nothing (exit 1).

Red, Green and Refactor:

| Slice          | Red (all failures by assertion)                      | Green                | Refactor |
| -------------- | ---------------------------------------------------- | -------------------- | -------- |
| Provider       | 4 failed, 17 passed                                  | 21 passed            | None.    |
| Failure notice | 4 failed against an empty component, 2 guards passed | 6 passed             | None.    |
| Routes         | 10 failed, 16 passed                                 | 87 passed (5 suites) | None.    |

Web: the failure notice was reviewed in light and dark at 390 and 1280 px, on an
export made with the web session storage temporarily changed to fail and a local
mock API; the change was reverted and not committed. It showed no sign-in field.

Manual: on 2026-12-02, after this correction, Bruno repeated the device
sign-out (from the dashboard, from the list with Android back, and with the API
stopped, including reopening the app) and reported everything as expected, with
no failure notice. The double storage failure cannot be forced by hand and is
covered only by the automated tests.

### Sign-out (S2-18)

Gates run on 2026-12-02 with Node 24 and pnpm 10.24.0, at `ea9fe2d` on top of
`develop` `cc526f9`. `pnpm verify` was run as its separate parts, with Jest
serial, because of the memory limit of the machine.

| Command                          | Result                                                                                                                                                                                 |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile` | Exit 0.                                                                                                                                                                                |
| `pnpm format:check`              | `All matched files use Prettier code style!`                                                                                                                                           |
| `pnpm typecheck`                 | Exit 0.                                                                                                                                                                                |
| `pnpm lint`                      | Exit 0 (`eslint . --max-warnings=0`).                                                                                                                                                  |
| `pnpm exec jest -i`              | `Test Suites: 38 passed, 38 total` · `Tests: 375 passed, 375 total`                                                                                                                    |
| `pnpm test:tooling`              | `pass 29` · `fail 0`                                                                                                                                                                   |
| `pnpm spec:validate`             | `Totals: 4 passed, 0 failed (4 items)`                                                                                                                                                 |
| `pnpm skills:check`              | Exit 0; skills discoverable by both agents.                                                                                                                                            |
| `pnpm exec jest -i --coverage`   | 375 passed. All files: 96.64% statements, 92.67% branches, 94.92% functions, 97.95% lines.                                                                                             |
| `pnpm build`                     | `Exported: dist`                                                                                                                                                                       |
| `pnpm run doctor`                | Failed, 19/20: patch mismatches in `expo` (58.1.0, expected ~58.1.1), `expo-router` and `@expo/metro-runtime`. `package.json`, the lockfile and `app.json` are identical to `develop`. |

Jest prints `Jest did not exit one second after the test run has completed` for
`session-provider.test.tsx`. The same file as it is on `develop` prints it too.

Documented session length: the search of the old value over `openspec`, `docs`
and `README.md` reported `openspec/changes/auth/design.md:3` before any edit and
prints nothing now (exit 1).

Red, Green and Refactor, recorded during the work:

| Slice             | Red (all failures by assertion)                 | Green                | Refactor                              |
| ----------------- | ----------------------------------------------- | -------------------- | ------------------------------------- |
| Service           | 4 failed of 4, against an empty skeleton        | 4 passed             | None.                                 |
| Provider          | 4 failed, 14 passed (13 existing and one guard) | 18 passed            | Extracted `close`; 18 passed.         |
| Hook              | 3 failed of 3, against an empty skeleton        | 3 passed             | None.                                 |
| Bar and colors    | 3 failed, 2 guards passed                       | 5 passed             | Import through `@/shared/components`. |
| Layout and routes | 13 failed, 3 guards passed                      | 56 passed (4 suites) | None.                                 |

#### Web, mock API

Chromium driven over the web export on 2026-12-02, against a local mock of the
login, current-user and logout routes, not the DistriLux API. At 390 and 1280 px,
light and dark: one “Sair” on the dashboard and on the list; browser back after
sign-out stayed at `/login`; with an unanswered logout, sign-in appeared after
about 3.06 s. With emulated system insets of 47 and 34, the screens received a
bottom inset of 0 and the bar 42 px of bottom padding. The activity indicator of
the disabled button is faint in the dark scheme (shared `Button`); “Saindo…”
states the progress in text.

#### Manual check by the developer

On 2026-12-02 Bruno reported every item of the following list as verified, on a
physical phone in Expo Go and on web against the local API. The phone model,
Android version and Expo Go version were not recorded. iPhone was not reported.

1. “Sair” on the dashboard and the list, clear of the system navigation and
   without doubled spacing.
2. Sign-out from the dashboard; sign-in remains after reopening the app.
3. Sign-out from the list; Android back does not reopen it.
4. With the API stopped, “Saindo…”, sign-in after about three seconds, and
   sign-in after reopening.
5. The bar in light and dark schemes.
6. Web sign-in and sign-out with the API running.
7. Replaying the signed-out token against `GET /api/v1/auth/me` answered 401.

### Sign-in (S1-09)

Gates run on 2026-11-29, after the final review fixes, on top of `develop`.

| Command or check          | Result                                                                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`       | Passed.                                                                                                                                        |
| `pnpm verify`             | Typecheck, lint, 26 suites and 273 Jest tests, 29 tooling tests, three strict OpenSpec changes and the skill checks passed.                    |
| `pnpm test:coverage -i`   | 273 tests passed, twice. Coverage: 95.72% statements, 92.13% branches, 93.69% functions, 97.78% lines.                                         |
| `pnpm build`              | Export passed.                                                                                                                                 |
| `pnpm run doctor`         | 20 of 21 checks. Doctor expects Expo `57.0.34`; `develop` pins `57.0.33`.                                                                      |
| Timeouts on a loaded host | The parallel `pnpm test:coverage` run had 5 tests exceed the 5 s limit, and one cold-cache run had 1. No assertion failed; serial runs passed. |

### Physical device (S1-09)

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
- ADR for sign-out: Not applicable. The change is local to the session provider
  and the auth feature, reversible, adds no dependency, boundary or data
  contract, and keeps the decisions of ADR-0002 (one provider owns the confirmed
  session; the token lives only in SecureStore).

## Usage

Follow [the LAN configuration and physical-device steps](../../README.md#sign-in-from-a-physical-phone).
Use the portal API's host and port in `EXPO_PUBLIC_API_URL` and restart Expo
after changing the value.

## Implementation notes

The branch of S1-09 was rebased onto `develop` after S1-08 was merged. Not in
this change: switching users,
“remember me”, and erasing cached numbers on sign-out (S2-19, which can build on
the provider's `signOut`).

Pending: “Sair” exists only in the confirmed manager area (the failure notice
belongs to a sign-out already asked for). The restoring,
offline and unverified-session screens have none, so a persistent failure while
validating a saved token still has no way out in the app.

The change is active in OpenSpec.
