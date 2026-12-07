---
change_id: manager-home-offline-figures
date: 2026-12-04
status: in-progress
owners: [Alam Guilherme Tavares Menezes]
tags: [mobile, manager-home, auth, offline]
related_adrs: [ADR-0002, ADR-0004]
openspec_change: openspec/changes/manager-home-offline-figures/
---

# Keep the manager's latest totals available offline

## Objective

Meet US-016 by allowing the manager to see her last complete revenue and
overdue totals, with their original fetch time, when the connection fails.

## Change made

Native SecureStore holds a versioned record containing only the reported
closed-week dates, aggregate amounts and counts, the original fetch instant,
and the session activity instant taken just before the request. Web uses page
memory. The store validates reads, serializes operations, and
invalidates older request tickets when erasure starts.

The session provider erases figures when access ends or changes. Token removal
and navigation are independent of figure erasure. A replacement sign-in waits
for erasure before accepting the new token.

## Resulting behavior

- Offline restoration with a saved token shows available aggregates with the
  dated alert and retry. Protected content and navigation stay closed.
- The offline view shows a reading only for less than 2 hours after the
  request that produced it, the API session idle limit. At the limit, while
  the view is open or on return to the foreground, the figures are hidden and
  erased; the token and the session status stay as they were.
- Without readable saved figures, offline restoration shows connection
  feedback and retry. Online verification keeps figures hidden.
- On a confirmed dashboard, a transport failure can show the saved pair if no
  pair is already in memory. A successful retry replaces the saved view.
- Sign-out, invalidation, a rejected role, and startup without a readable
  token remove access to the snapshot. The next sign-in requires cleanup.

## Impact

The change modifies the authentication gate and applies to Android, iOS, and
web. The dashboard and at-risk deep links retain their normal behavior after
validation. Browser reload clears the snapshot. Existing API contracts,
environment settings, native permissions, and package pins are unchanged.
The production change ships as JavaScript only. The dated alert is announced
once when shown with stored figures.

## Validations executed

Base: local `develop` at `f6f2804` with S2-18 PR commit `2901af1` integrated
locally by decision of the author (Alam). Before opening the PR, only the S2-19
change was reapplied to develop at `1ada4a5`, which contains the merged S2-18.

| Command                                                                                                                                                                                                                                 | Observed output                                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`                                                                                                                                                                                                        | `Lockfile is up to date, resolution step is skipped` and `Done in 7m 4.9s using pnpm v10.24.0`.                                                                                                                                                                                                                |
| `pnpm test test/__tests__/manager-session.test.tsx test/__tests__/manager-sign-out.test.tsx src/features/manager-home/__tests__/update-time.test.ts --runInBand -t 'offline aggregate presentation\|offline fetch time\|T11\|T12\|T13'` | `Test Suites: 3 passed, 3 total`; `Tests: 53 skipped, 25 passed, 78 total`.                                                                                                                                                                                                                                    |
| `pnpm format:check`                                                                                                                                                                                                                     | `All matched files use Prettier code style!`                                                                                                                                                                                                                                                                   |
| `pnpm verify`                                                                                                                                                                                                                           | TypeScript and lint exited successfully. Jest reported `45 passed, 45 total` suites and `487 passed, 487 total` tests. Tooling reported `pass 29`; strict OpenSpec reported `Totals: 6 passed, 0 failed (6 items)`; the skills check passed. Jest reported that it force-exited one worker after the test run. |
| `pnpm test:coverage`                                                                                                                                                                                                                    | Parallel run: `1 failed, 486 passed, 487 total`. A login test hit Jest's 5-second timeout.                                                                                                                                                                                                                     |
| `pnpm test:coverage --runInBand`                                                                                                                                                                                                        | `45 passed, 45 total` suites and `487 passed, 487 total` tests. Statements 97.28%, branches 93.89%, functions 96.37%, lines 98.35%.                                                                                                                                                                            |
| `pnpm build`                                                                                                                                                                                                                            | Android, iOS, and web bundled successfully with the public CI configuration. `Exported: dist`.                                                                                                                                                                                                                 |
| `pnpm run doctor`                                                                                                                                                                                                                       | `19/20 checks passed. 1 checks failed.` Expo expected patch upgrades for `@expo/metro-runtime`, `expo`, and `expo-router`. The manifests and lockfile match `develop`. The author (Alam) decided to proceed with this result recorded.                                                                         |

After the Gate 2 fixes, the targeted suite reported `13 passed` tests across
three suites. `pnpm format:check` passed and `pnpm verify` reported
`45 passed, 45 total` suites, `491 passed, 491 total` tests, 29 tooling
tests passing, and six valid OpenSpec changes. Jest again reported a worker
termination warning. `pnpm test:coverage --runInBand` reported
`491 passed, 491 total` tests with 97.30% statements, 93.73% branches,
96.37% functions, and 98.36% lines. `pnpm build` bundled Android, iOS,
and web and reported `Exported: dist`.

The web export was exercised in Microsoft Edge with synthetic API responses
at 360 × 800 and 412 × 915 in light and dark. In all four configurations,
the loaded aggregate values and original update time remained visible when
the network was disabled, the offline notice cleared on reconnection, and
a page reload returned to sign-in without figures. All four layouts had no
horizontal overflow, and screenshots were captured with synthetic data.

On a physical Android device using Expo Go and the synthetic LAN API, the
manager signed in and loaded the dashboard. In airplane mode the open app
kept R$ 184.500,00 and 12 overdue customers on screen. A manual refresh
showed the retryable network error and preserved the same totals. Expo Go
could not reopen the project without reaching Metro, so this check does not
establish persistence across a native restart. The footer was partly clipped
above the sign-out bar in the supplied screenshot, and the tester reported
difficulty scrolling to it.

There was no connected Android device, Android SDK, or installed Android
emulator available on this host. iOS device verification is unavailable on
Windows. Antonio tested the app on iOS at `d7dfa41`, before the review
corrections, so that check did not cover the 2-hour limit. CI passed on
`91e0c17`.

On 06/12/2026, Bruno (not the author) ran the native Android check on
`274b7d2` with a physical device, serving Metro over USB so the app reopened
while the API was unreachable in airplane mode. Reopening offline showed the
same figures with the original fetch time; first use offline, sign-out,
switching accounts, and an expired session (401) showed no figures; both
themes kept the notice clear of the system bars. The 2-hour limit and corrupt
or old records were not exercised on the device. Antonio accepted the limit as
covered by the unit tests and approved the merge without the screenshot or the
second screen size.

The first independent Gate 2 review returned FAIL against `develop`
(`f6f2804`) and the full local working tree. The follow-up review returned
**PASS** after the app began revalidating across unknown connection states,
kept the dated reading through failed retries, and strengthened T02, T05,
T15, and T17. The planning prompt still records Gate 1 as pending.

## Review corrections (06/12/2026)

The review found that saved figures could appear offline long after the API
session had expired, which the S2-19 task forbids. Antonio chose to follow the
task with the 2-hour limit and had his session make the corrections:

- The record moved to version 2 with `sessionActiveAt`, taken before the
  request; version 1 records are discarded on read.
- `lastFigures.read()` accepts an optional `{ now, maxAgeMs }`. The offline
  view reads with `OFFLINE_FIGURES_MAX_AGE_MS` (2 hours, tied to the API's
  `SESSION_TTL_HOURS`), schedules a timer until the limit and reads again on
  foreground entry. The validated dashboard fallback reads without the limit.
- ADR-0004, the design, and the specifications record the limit and the
  accepted risks. The sample-data `manager-home` change specification was
  restored to its `develop` text, and the `auth` and
  `manager-home-real-numbers` specifications keep only the edits where their
  old text became false.

Red: with the new tests and the production code stashed, the focused run
reported `27 failed, 68 passed, 95 total` (5 of 7 suites failed on
assertions). Green: the same run reported `95 passed, 95 total`. After the
corrections, `pnpm format:check` passed, `pnpm verify` reported `46 passed`
suites and `510 passed` tests, 29 tooling tests, and six valid OpenSpec
changes, and `pnpm test:coverage --runInBand` reported `510 passed` with
97.26% statements, 94.12% branches, 96.48% functions, and 98.42% lines.
The Android airplane-mode check is recorded in the verification section
above; the 2-hour limit is covered by the unit tests.

## Related artifacts

- [Proposal](../../openspec/changes/manager-home-offline-figures/proposal.md)
- [Design](../../openspec/changes/manager-home-offline-figures/design.md)
- [Authentication specification](../../openspec/changes/manager-home-offline-figures/specs/auth/spec.md)
- [Manager home specification](../../openspec/changes/manager-home-offline-figures/specs/manager-home/spec.md)
- [Tasks](../../openspec/changes/manager-home-offline-figures/tasks.md)
- [ADR-0004: Retain manager aggregates for offline restoration](../adr/0004-mobile-offline-figures.md)
- [ADR-0002: Centralize the mobile manager session](../adr/0002-mobile-manager-session.md)

## Usage

Load the manager dashboard with a validated session. With a saved token and
no connection, reopen the native app to see the last aggregate reading and
its original fetch time. Use **Tentar novamente** to retry session validation.

## Implementation notes

An ADR is warranted because offline restoration changes a durable storage and
authorization boundary and defines privacy and lifecycle invariants. ADR-0004
records those decisions. A remotely revoked session can still display its
last aggregates while the device remains offline, for at most 2 hours after
the last accepted request. If native storage refuses
both deletion and overwrite for both the token and the snapshot, an offline
restart can expose that snapshot.
