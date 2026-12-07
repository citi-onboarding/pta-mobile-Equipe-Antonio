---
change_id: manager-home-return-refresh
date: 2026-12-07
status: in-progress
owners: [Kaio Ruan da Silva Barros]
tags: [mobile, manager-app, us-002, us-016, s2-30]
related_adrs: []
openspec_change: openspec/changes/manager-home-return-refresh/
---

# Refresh the manager home when the app returns

## Objective

The manager leaves the app open and comes back the next day. The overview must not present yesterday's numbers as today's: on return it is drawn again, so the update time names the day, and it reads the numbers again when the phone is online (US-002, US-016).

## Change made

- `useManagerNumbers` listens to `AppState`. A return is `previous !== "active" && next === "active"`, the rule `SessionProvider` and `useOfflineFigures` already use.
- The hook keeps `now` in state, set on every return and whenever the current reading settles, and passes it down to `describeUpdateTime`. `ManagerHomeScreen` takes it as an optional prop.
- `jest.config.js` compiles with the React Compiler when `app.json` enables it, as Metro does.
- It calls the existing `load()` only when `useIsOnline()` is `true`, read through a ref so the listener does not resubscribe, and only when no reading is in flight. The in-flight marker holds the id of the current reading and is released in `finally` by that reading only, so a failed reading, a 401 or a reading replaced by pull to refresh never leaves it stuck (task S2-30, decision D1: no time window).
- The shared AppState fake moved to `test/mocks/app-state.ts`.

## Resulting behavior

- Numbers obtained on 23/11 at 23:50, return on 24/11 at 09:00 with a connection: "atualizado em 23/11 às 23:50" while both portal readings run again, then the new numbers and "atualizado às 09:00".
- Return without a connection: the same numbers, "atualizado em 04/12 às 18:40", the "Sem conexão" notice, and no request.
- Unknown connection state on return: no request; numbers kept.
- Two returns while the reading is still in flight: one pair of requests reaches the portal.
- A reading on return that fails keeps the numbers and the update time, with the refresh error; the next return reads again.
- A manual update after midnight dates the old numbers when it fails, and shows only the time when it succeeds.
- Saved numbers on display (offline start) are replaced by a reading on return with a connection.
- Going to the background reads nothing.
- An expired session found on return leads to sign-in, through `SessionProvider`; the token is erased.

## Impact

- Navigation and deep links: none. API: the same two `GET /api/v1/sales-dashboard/...` readings; nothing new on the server.
- Platforms: Android, iOS and web share the code. On iOS an `inactive → active` change, such as closing the control centre, also counts as a return, as it already does for the session check.
- JavaScript only: no dependency, config plugin, permission or `app.json` change. Rollback is reverting the commit.
- Security and privacy: nothing new is stored; a reading on return saves the same aggregate record a pull to refresh saves (S2-19).
- Not covered: the day changing while the app stays in the foreground.

## Validations executed

On commit `6a3ef1f`, with Node 24.23.0 and pnpm 10.24.0:

- Red of the hook tests: `pnpm test src/features/manager-home/__tests__/use-manager-numbers.test.ts src/features/manager-home/__tests__/use-offline-figures.test.ts` → `Tests: 8 failed, 23 passed, 31 total`, all on assertions (for example `Expected number of calls: 4 / Received number of calls: 2`).
- Green: `pnpm test src/features/manager-home` → `Tests: 121 passed, 121 total`.
- Mutations, reverted afterwards:
  - without the in-flight guard → `Expected number of calls: 4 / Received number of calls: 6`;
  - a guard that is never released → 7 failures;
  - the hook from `develop` → the day-change test fails on the request count, and the offline test fails on `Unable to find an element with text: atualizado em 04/12 às 18:40`;
  - without only the redraw → the offline test fails on the same text.
- Route test of the expired session on return: `pnpm test test/__tests__/manager-session.test.tsx` → `Tests: 48 passed, 48 total`.
- `pnpm format:check` → `All matched files use Prettier code style!`
- `pnpm verify`:
  - typecheck, lint, `Test Suites: 47 passed, 47 total`, `Tests: 564 passed, 564 total`;
  - tooling `ℹ pass 29`;
  - `openspec validate --all --strict` → `Totals: 8 passed, 0 failed (8 items)`;
  - skills check ok.

  A first run on a loaded machine had two first-test 5 s timeouts in route suites outside this change; the rerun passed.

- `pnpm test:coverage --runInBand` → `Tests: 564 passed, 564 total`, all files `97.65` statements / `94.72` branches; `use-manager-numbers.ts` `98.52` / `94.44`, uncovered branches at lines 94 and 111 from before this change.

PR review, 07/12/2026, on top of `4d18680`:

- Defect found: `app.json` enables the React Compiler, which memoized the update time, so the app kept "atualizado às HH:MM" on the next day. Jest did not run the compiler, so the runs above passed. The day-change results above were not true of the built app.
- Red: with the compiler enabled in Jest, `jest -i` → `Tests: 2 failed, 562 passed, 564 total`, both day-change tests; with the manual-update tests added, `jest -i manager-home-integration` → `3 failed, 4 passed`.
- Green: `jest -i manager-home` → `Tests: 125 passed, 125 total`.
- `pnpm format:check` and `pnpm verify` → `Test Suites: 47 passed`, `Tests: 566 passed, 566 total`, tooling `pass 29`, `Totals: 8 passed, 0 failed`.
- `pnpm test:coverage --runInBand` → `Tests: 566 passed`, all files `97.65` statements / `94.55` branches.
- Web export in headless Chromium, scripted by Claude Code for the reviewer, with a fictional API and the clock moved one day: return with a connection reads again; offline return shows "atualizado em 07/12 às 12:43" and "Sem conexão" with no request; the next return online reads again. Overview in light only.
- By hand on `0a68b97`, 07/12/2026, reported as passing by the PR reviewer on Android and iPhone: the day change offline (dated time, "Sem conexão") and the return with a connection (new reading, time only).

## Related artifacts

- Proposal: `openspec/changes/manager-home-return-refresh/proposal.md`
- Specification: `openspec/changes/manager-home-return-refresh/specs/manager-home/spec.md`
- Design: `openspec/changes/manager-home-return-refresh/design.md`
- Tasks: `openspec/changes/manager-home-return-refresh/tasks.md`
- ADR: Not applicable.
  - The change adds one more trigger to the existing reading inside one feature hook. It is local and reversible by reverting one commit.
  - It changes no system boundary, data contract or stored data, adds no dependency and sets no new security invariant.
  - The one trade-off, the in-flight guard without a time window, was decided by the task owner and is recorded in design D5.

## Usage

Leave the app in the background and come back. With a connection the overview reads again; without one it keeps the numbers and names their day.

## Implementation notes

- Archive this change after `manager-home`, `manager-home-real-numbers` and `manager-home-offline-figures`: its requirement is added to the `manager-home` capability, which none of them has archived yet.
- The route test emits the return to every listener. The older test `revalidates on foreground entry and clears an expired session` reaches only the first one, the `SessionProvider`, and keeps its four requests.
