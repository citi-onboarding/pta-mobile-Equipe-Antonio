---
change_id: risk-without-seller-and-shared-notices
date: 2026-12-11
status: in-progress
owners: [Bruno Rodrigues]
tags: [mobile, manager-app, us-016, us-017, rn-08, s3-44]
related_adrs: []
openspec_change: openspec/changes/risk-without-seller-and-shared-notices/
---

# Customers at risk without a seller, and one notices reading

## Objective

Make the app agree with the portal and with itself: list a customer at risk who has no seller (S3-44-A1), and open the notices list with the reading the home shortcut counted (S3-44-A2). Cover the failure and lifecycle paths of the four reads.

## Change made

- The churn-risk adapter names a blank portal seller "Sem vendedor" (`null` is accepted defensively; the API always sends text). The record check is unchanged: a missing or non-text seller is still left out and counted.
- The "Sem vendedor" group offers no message to a seller, and its row shows and announces "Sem vendedor" instead of a portfolio.
- `NoticesProvider`, mounted around the authenticated stack, keeps the last successful notices reading in memory. The list screen opens with it while it is under 5 minutes old, and reads again otherwise; the home shortcut still reads each time home is focused.
- A new read or a lost connection seen by an active reader discards the shared reading, and only the most recently started read can share its result.
- New service and hook tests for `getChurnRisk`, `useChurnRisk`, `getNotices` and `useNotices`.

## Resulting behavior

- A customer without a seller appears in the list under "Sem vendedor", and the rows agree with the high and medium counts.
- Tapping "Avisos (n)" within 5 minutes of the home reading shows those n notices with their read time, without a new request. Later, the list reads again, so an expired or revoked session goes to sign-in.
- Opening the list by address, or while the shortcut is loading or failed, reads as before.
- Retry, return to the foreground and reconnection read again.
- Sign-out and session expiry drop the shared reading.

## Impact

- API: no contract change. `GET /api/v1/notices` is requested once less when the list is opened from home.
- Navigation: no new route; the manager layout mounts a provider.
- Security and privacy: the shared reading is in memory only; nothing new is written to the device.
- Platforms and release: JavaScript only for Android, iOS and web. No dependency, permission or native change.
- Trade-offs: the list can show a reading up to 5 minutes old (its time is visible); the revenue panel total includes customers that cannot be forwarded because they have no seller.

## Validations executed

Node 24.21.0, pnpm 10.24.0, Jest serial with `NODE_OPTIONS=--max-old-space-size=3072`.

| Command                                                                                           | Actual result                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm install --frozen-lockfile`                                                                  | `Done in 1.8s using pnpm v10.24.0`                                                                                                                                                                                                         |
| `jest -i src/features/churn-risk src/features/notices test/__tests__/notices-navigation.test.tsx` | `Test Suites: 19 passed`; `Tests: 248 passed`                                                                                                                                                                                              |
| `pnpm format:check`                                                                               | `All matched files use Prettier code style!`                                                                                                                                                                                               |
| `pnpm typecheck`                                                                                  | `tsc --noEmit`, exit 0                                                                                                                                                                                                                     |
| `pnpm lint`                                                                                       | `eslint . --max-warnings=0`, exit 0                                                                                                                                                                                                        |
| `jest -i`                                                                                         | `Test Suites: 83 passed, 83 total`; `Tests: 924 passed, 924 total`. One later run failed `bottom sheet motion › grows into place and fades in` (S3-37 animation timing, untouched here); it passed 6 times alone and in the next full run. |
| `jest -i --coverage`                                                                              | `Tests: 924 passed, 924 total`; 97.07% statements, 92.63% branches, 96.54% functions, 97.79% lines                                                                                                                                         |
| `pnpm test:tooling`                                                                               | `tests 29`, `pass 29`, `fail 0`                                                                                                                                                                                                            |
| `pnpm spec:validate`                                                                              | `Totals: 14 passed, 0 failed (14 items)`                                                                                                                                                                                                   |
| `pnpm skills:check`                                                                               | 17 skills mirrored, 6 `openspec-*` in both targets                                                                                                                                                                                         |
| `pnpm build`                                                                                      | Failed without `EXPO_PUBLIC_API_URL`; with `EXPO_PUBLIC_API_URL=https://distrilux.example.test` it exported Android, iOS and web (19 static routes). `dist/` removed afterwards.                                                           |

Jest prints its "did not exit one second after the test run" warning, as in earlier changes.

Not performed: checks by hand on Android, iPhone or web, in light or dark. The change adds no color, font or radius; the device checks belong to the S3-44 manual script.

## Related artifacts

- Proposal: [proposal.md](../../openspec/changes/risk-without-seller-and-shared-notices/proposal.md)
- Specifications: `openspec/changes/risk-without-seller-and-shared-notices/specs/` (`churn-risk`, `churn-risk-record-validation`, `notices`)
- Design: [design.md](../../openspec/changes/risk-without-seller-and-shared-notices/design.md)
- Tasks: [tasks.md](../../openspec/changes/risk-without-seller-and-shared-notices/tasks.md)
- ADR: Not applicable. The change adapts one portal field and holds one reading in React context inside a single feature; both are local, reversible and set no cross-cutting convention.

## Usage

Open the manager home with a configured API. The risk card opens the list; the "Avisos" shortcut opens the notices counted on it.

## Implementation notes

- The base requirements live in unarchived changes, so the delta only adds requirements. Archive after `churn-risk`, `churn-risk-record-validation`, `churn-risk-portal-data`, `manager-mobile-redesign` and `notices`.
- A seller code spelled "Sem vendedor" would be treated as no seller.
