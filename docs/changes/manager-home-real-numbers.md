---
change_id: manager-home-real-numbers
date: 2026-12-03
status: in-progress
owners: [Kaio Ruan da Silva Barros]
tags: [mobile, manager-app, us-016, s2-17]
related_adrs: []
openspec_change: openspec/changes/manager-home-real-numbers/
---

# Real revenue and overdue counts on manager home

## Objective

Replace illustrative revenue and overdue indicators with validated values from the portal API, while leaving churn risk clearly marked as sample data.

## Change made

- Added full Zod validation of the S1-16 weekly-revenue and overdue-customers responses at the feature API boundary, plus a check that the returned week is the last closed Recife week. The reads use the bound portal bearer token.
- Added a feature hook that commits a pair of successful readings together, retries failures, and rejects late results from superseded requests. A failed refresh retains the preceding complete pair and its original update time in memory.
- Made the screen presentational with pull to refresh, initial loading, and retryable failure messages. Only the churn-risk card uses sample data.
- Added one-decimal comparison for real revenue and a login notice when the active portal session expires.
- Reconciled the prior illustrative manager-home specification with the real-data and loading behavior in this change's modified requirements.

## Resulting behavior

- The manager sees the last closed week's revenue, previous-week comparison, and distinct overdue customer count from the portal API, with no sample label on those values.
- Risk remains illustrative with a visible and accessible "dados de exemplo" notice.
- A malformed or partial response cannot appear as a complete new reading. The manager can retry or pull down to refresh; a 401 clears the saved token and returns her to login with an expired-session message.

## Impact

The manager route and risk-list deep link remain. This is a JavaScript dependency and behavior update; it adds no native module, permission, or config plugin. Android, iOS, and web share the same implementation. The app uses only the portal API; the server remains responsible for manager authorization and Recife week calculations. Zod is pinned exactly at 4.6.7. The in-memory prior reading on failed refresh is not an offline cache; persistence remains S2-19.

## Validations executed

- `openspec validate manager-home-real-numbers --strict --no-interactive`: `Change 'manager-home-real-numbers' is valid`.
- Red, focused screen test: failed on the `+14,5%` assertion because `+15%` was rendered. Green: 1 passed.
- Red, focused API test: failed on `expect(...).resolves.toEqual` because the scaffold returned `{}`. Green API suite: 8 passed.
- Red, focused loading test: failed because "Carregando números…" was absent. Green focused states: 4 passed.
- Red, focused hook test: failed because `numbers` remained null. Green hook suite: 4 passed.
- Red, focused 401 test: failed because the login had no expired-session notice. Green: 1 passed and the SecureStore deletion assertion passed.
- `pnpm typecheck`: passed after the API, hook, and session changes.
- `pnpm verify` with Jest in serial mode on Windows after Portao 2 corrections: 36 suites and 368 tests passed; tooling 29/29, strict OpenSpec validation 5/5, typecheck, lint and skills checks passed. The first parallel Jest run had two 5-second test timeouts under Windows load; both passed in serial mode.
- After the Portao 2 corrections, the three focused manager-home suites passed 74/74 tests and the route session suite passed 17/17 tests.
- Portao 2 initially returned `NÃO PASSA`: the prior manager-home spec needed modified requirements, the current Recife week needed a check, and pull to refresh needed a full integration assertion. After correction and rerunning affected gates, its independent conference returned `PASSA`.
- `pnpm format:check`: `All matched files use Prettier code style!`. `pnpm test:coverage --runInBand`: 36 suites and 368 tests passed; statements 96.24%, branches 92.75%, functions 95.07%, lines 97.94%. `pnpm build`: passed; Expo exported Android, iOS and web bundles.
- `pnpm run doctor`: 19/20 checks passed with network access. The remaining version check reports three pre-existing one-patch differences from the current Expo recommendations (`expo` 58.1.0 vs ~58.1.1, `expo-router` 58.0.33 vs ~58.0.34, `@expo/metro-runtime` 58.0.17 vs ~58.0.18). This change adds only Zod; it does not alter those baseline Expo packages.
- On an iOS device using Expo Go 58 as reported by Kaio, the local S1-16 API loaded the closed week with zero revenue and zero overdue customers from the empty database; only churn risk carried the sample label. When the API stopped, pull to refresh displayed the retryable refresh error while retaining the prior pair and update time. The two success screenshots supplied for before and after refresh are byte-identical, so they do not independently demonstrate a successful refresh; the automated integration test covers both renewed GETs and the new update time. Android Expo Go and web visual checks remain pending.
- User-supplied captures: [loaded home](./evidence/s2-17-home-ios.png) and [refresh error with prior values](./evidence/s2-17-refresh-error-ios.png).

## Related artifacts

- [Proposal](../../openspec/changes/manager-home-real-numbers/proposal.md)
- [Specification](../../openspec/changes/manager-home-real-numbers/specs/manager-home/spec.md)
- [Design](../../openspec/changes/manager-home-real-numbers/design.md)
- [Tasks](../../openspec/changes/manager-home-real-numbers/tasks.md)
- ADR: Not applicable. This reuses the existing HTTP session boundary and makes a local, reversible change to the dashboard feature. The new Zod declaration is a direct pure JavaScript dependency already present transitively; it does not establish a new cross-feature contract.

## Usage

Set `EXPO_PUBLIC_API_URL` to the portal API origin, start the app, sign in as a manager, and pull down on the home to refresh both readings. See the README for a local API and Expo Go 58 check.

## Implementation notes

The S1-16 backend worktree defines the response contract; a deployed API and device check must be recorded separately. The existing `openspec/config.yaml` still says Expo SDK 57, while `package.json` and the local integration branch use Expo 58. No offline number persistence is included.
