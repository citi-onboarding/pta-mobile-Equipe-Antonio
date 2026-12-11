---
change_id: notices
date: 2026-12-08
status: in-progress
owners: [Bruno Rodrigues]
tags: [mobile, notices]
related_adrs: []
openspec_change: openspec/changes/notices/
---

# Notices in the manager app

## Objective

Give the manager a counted home shortcut to read the notices returned by the portal, including when they were fetched, and explain when a network connection is required.

## Change made

- Added the notices feature with per-record Zod validation, sample-only behavior when no API is configured, online and foreground refresh, and no device persistence.
- Added the accessible notices screen, status-aware rows, counted shortcut, and authenticated manager route.
- Moved `describeUpdateTime` into shared utilities so both manager home and notices can use it without cross-feature imports.
- Changed dashboard route-test defaults to return responses by URL and updated tests for the extra home request.
- Expanded regression coverage after Gate 2 reviews for an empty result with a zero-count shortcut, no shortcut count during errors, HTTP errors without sample fallback followed by a successful retry, foreground refresh success/failure and updated time, repeated accessibility announcements, and WCAG AA token contrast in both schemes.

## Resulting behavior

- The manager can open Avisos from the home shortcut; successful reads show the server-provided title, detail, and fetch time in server order.
- Invalid notice records are omitted and counted; a malformed envelope or failed real request shows a retryable error. Sample data appears only without a configured API and is labelled as sample data.
- With no connection, the list and fetch time are hidden and the screen says “Conecte-se para ver os avisos”; a fresh read starts when connectivity returns.
- The shortcut only shows a count for a successful current read, and does not fetch while the home route is unfocused.

## Impact

- Adds the manager route `/notices` and a read-only request to `GET /api/v1/notices`; the app remains manager-only and relies on the server role check.
- Affects the home shortcut composition and shared update-time utility. No environment variables, dependencies, permissions, native configuration, or storage were added; this is a JavaScript-only update and needs no native build.
- The user confirmed manual checks on Android, iPhone, and web in light and dark schemes at two screen sizes, including TalkBack/VoiceOver announcements. Screenshots and per-platform findings were not supplied; screenshots are omitted from the PR at the user's request. Automated contrast checks measure the text/surface token pairs at WCAG AA in both schemes. The repository build exported Android, iOS, and web bundles.

## Validations executed

- `node /home/bruno/.cache/node/corepack/v1/pnpm/10.24.0/bin/pnpm.cjs install --frozen-lockfile` — lockfile current, no packages downloaded; `prepare` printed `error: could not lock config file .git/config: Read-only file system`, then completed skill mirroring. No dependency or lockfile changes were made.
- `node /home/bruno/.cache/node/corepack/v1/pnpm/10.24.0/bin/pnpm.cjs format:check` — `All matched files use Prettier code style!`
- `node /home/bruno/.cache/node/corepack/v1/pnpm/10.24.0/bin/pnpm.cjs typecheck` — `tsc --noEmit` completed with exit code 0.
- `node /home/bruno/.cache/node/corepack/v1/pnpm/10.24.0/bin/pnpm.cjs lint` — `eslint . --max-warnings=0` completed with exit code 0.
- `NODE_OPTIONS=--max-old-space-size=3072 node_modules/.bin/jest -i test/__tests__/notices-navigation.test.tsx -t 'empty list|HTTP'` — 4 tests passed, 5 skipped by the filter.
- `NODE_OPTIONS=--max-old-space-size=3072 node_modules/.bin/jest -i src/features/notices/__tests__/notices-screen.test.tsx -t 'announces loading again'` — 1 test passed.
- `NODE_OPTIONS=--max-old-space-size=3072 node_modules/.bin/jest -i src/features/notices/__tests__/notices-shortcut.test.tsx -t 'plain label after'` — 1 test passed.
- `NODE_OPTIONS=--max-old-space-size=3072 node_modules/.bin/jest -i src/features/notices/__tests__/use-notices.test.ts -t 'foreground refresh'` — 2 tests passed, 7 skipped by the filter.
- `NODE_OPTIONS=--max-old-space-size=3072 node_modules/.bin/jest -i src/features/notices/__tests__/contrast.test.ts` — 10 contrast cases passed for five token pairs in both schemes; each pair measured at least 4.5:1.
- `NODE_OPTIONS=--max-old-space-size=3072 node_modules/.bin/jest -i` — 56 suites passed, 626 tests passed. Jest printed its existing open-handle warning after the suite.
- `NODE_OPTIONS=--max-old-space-size=3072 node_modules/.bin/jest --coverage -i` — 56 suites passed, 626 tests passed; total statements 97.83%, branches 94.9%, functions 97.05%, lines 98.67%. Jest printed its existing open-handle warning after the suite.
- `node /home/bruno/.cache/node/corepack/v1/pnpm/10.24.0/bin/pnpm.cjs test:tooling` — 29 tests passed, 0 failed when rerun outside the sandbox. Its first sandboxed run received `EPERM` when the tooling test tried to spawn `git`.
- `node /home/bruno/.cache/node/corepack/v1/pnpm/10.24.0/bin/pnpm.cjs spec:validate` — 9 changes passed, 0 failed.
- `node /home/bruno/.cache/node/corepack/v1/pnpm/10.24.0/bin/pnpm.cjs skills:check` — all 17 mirrored skills and 6 OpenSpec skills passed.
- `node /home/bruno/.cache/node/corepack/v1/pnpm/10.24.0/bin/pnpm.cjs build` — Expo export completed for Android, iOS, and web; static `/notices` and `/(manager)/notices` routes were emitted.

## Related artifacts

- Proposal: [openspec/changes/notices/proposal.md](../../openspec/changes/notices/proposal.md)
- Specification: [openspec/changes/notices/specs/notices/spec.md](../../openspec/changes/notices/specs/notices/spec.md)
- Design: [openspec/changes/notices/design.md](../../openspec/changes/notices/design.md)
- Tasks: [openspec/changes/notices/tasks.md](../../openspec/changes/notices/tasks.md)
- ADR: Not applicable. The new feature uses the existing API client and session boundary, adds no persistence or dependencies, and its routing and refresh behavior are local and reversible; no durable architecture boundary or trade-off was introduced.

## Usage

Open Avisos from the manager home. Configure the portal API to load real notices; with no API configured, clearly labelled fictional sample notices are shown.

## Implementation notes

- The mobile app displays the server's `title` and `detail` verbatim. The current S3-09 waiting-order detail does not name the seller requested by US-017; this remains a known contract gap.
- Sample companies use “Exemplo” in their names, not the task's Obras Pitanga and Comercial Exemplo Trinta e Um examples, to prevent sample records from being mistaken for real notices.
- Real notices require back PR #57 to be merged; before that, a 404 is shown as a retryable error. Two initial Gate 2 reviews found gaps in T03, T05, T07, T10, and T14; follow-up tests now cover those cases. Gate 2 passed on the code at `b2d0d41f0875c6eaf6f15354fa7f297dd0cf6b17` and its final documentation commit; the approved prompt records the final reviewed SHA.
