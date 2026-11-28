---
change_id: auth
date: 2026-11-28
status: in-progress
owners: []
tags: [mobile, auth, navigation]
related_adrs: [ADR-0002]
openspec_change: openspec/changes/auth/
---

# Manager-only mobile sign-in

## Objective

Allow the sales manager to enter the mobile app with her portal credentials
and reopen it while her portal session is valid. Protect both manager
destinations and return to sign-in when the session expires.

## Change made

- Added the auth service, form hook, accessible screen, and session feedback.
- Added a provider for native restoration, foreground checks and expiry. The
  existing HTTP client attaches the token to the configured DistriLux API.
- Moved the existing home and at-risk routes into the protected manager group
  using S1-08 PR #4 as the local integration base.
- Cleared form inputs after role denial and protected reconnection from dropping
  a retry while an offline validation is in flight.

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

## Impact

The form uses the shared portal login and current-user contract. The
`EXPO_PUBLIC_API_URL` must point to the DistriLux API for sign-in. Android and
iOS use the native SecureStore module and require a new distribution build.
Web session state lives in memory and is cleared after a page reload. The UI
uses the current shared tokens, with the v2 adaptation owned by the separate
design migration.

## Validations executed

| Command or check                                  | Result                                                                                                                                                                                                                                                              |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`                               | Prettier found all files formatted.                                                                                                                                                                                                                                 |
| `pnpm verify`                                     | Types and lint passed. Jest reported 25 suites and 255 tests passed. All 29 tooling tests, three strict OpenSpec changes and the skill checks passed.                                                                                                               |
| `pnpm test:coverage --runInBand --watchman=false` | 255 tests passed. Global coverage was 95.28% statements, 90.24% branches, 93.45% functions and 97.43% lines.                                                                                                                                                        |
| `pnpm build`                                      | Exported Android, iOS and web, including the public `/login` and `/churn-risk` paths.                                                                                                                                                                               |
| `pnpm run doctor`                                 | 20 of 21 checks passed. Expo Doctor expects the Expo patch `57.0.34` while the current `develop` baseline pins `57.0.33`. No SecureStore version mismatch was reported.                                                                                             |
| Web, local S1-01 fixture                          | Checked the form at 390 and 1280 px, keyboard focus and password masking, seller denial, manager navigation to the risk list, and a reload redirect to sign-in.                                                                                                     |
| Independent Gate 2 review                         | Passed after the credential-clearing and reconnect fixes and the expanded Bearer tests.                                                                                                                                                                             |
| Physical Expo Go                                  | Pending. The Android device reached the project through the temporary tunnel, but its Expo Go supported SDK 58 and could not install the SDK 57 build required by the project. Repeat the exercise on a compatible Android device with the synthetic S1-01 fixture. |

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

The implementation is stacked on S1-08 PR #4, commit `1cdcc44`. Its initial
draft pull request uses the S1-08 branch as the review base. After PR #4
merges, verify the diff and retarget the S1-09 pull request to `develop`.
The physical test and human review by Bruno and Antonio remain pending.
The change is active in OpenSpec.
