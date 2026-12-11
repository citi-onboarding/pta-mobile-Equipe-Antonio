---
change_id: auth-production-api-address
date: 2026-12-10
status: in-progress
owners: []
tags: [auth, configuration, security]
related_adrs: []
openspec_change: openspec/changes/archive/2026-12-10-auth-production-api-address/
---

# Require an HTTPS API address in production

## Objective

A production build accepted a plain `http://` API address, or none at all
(finding S3-36-A4, low). It must refuse both before anyone types a password.

## Change made

`src/config/env.ts` checks the address once, when it loads: in production it
reuses `required()` for a missing value and refuses anything that does not start
with `https://`, in any letter case.

## Resulting behavior

- Production with `http://` or a scheme-less address: fails at start-up, naming
  `EXPO_PUBLIC_API_URL`.
- Production with the address unset, empty, or blank: fails the same way.
- Production with an `https://` address: unchanged.
- Staging: the same rule as production (review M17.2, manager decision D3,
  2026-12-11).
- `EXPO_PUBLIC_ENV` set to an unknown name (`prod`, `Production`): fails at
  start-up, naming `EXPO_PUBLIC_ENV`.
- Development: unchanged, including `http://localhost` and no `.env`.

## Impact

- A production build, or a local `.env` with `EXPO_PUBLIC_ENV=production`, no
  longer starts without an HTTPS address. `expo export` fails for it too.
- JavaScript only, no native build. No API, navigation, or dependency change.
- A build that omits `EXPO_PUBLIC_ENV` counts as development and is not
  protected: the delivery build must set `EXPO_PUBLIC_ENV=production` (README).
  Where that build is made, and failing at build time instead of at start-up,
  are still open.

## Validations executed

Node 24.21.0, pnpm 10.24.0, Jest serial (`-i`) because of memory limits.

- Tests first, as `test.failing`; run as plain `test`: 6 failed with "Received
  function did not throw", 4 passed. Each test was broken once by a mutation.
- `jest -i src/config` after the change: 10 passed.
- `pnpm format:check`, `pnpm typecheck`, `pnpm lint`: passed.
- `jest -i` and `jest -i --coverage`: 82 suites, 880 tests passed.
- `pnpm test:tooling`: 29 passed. `pnpm spec:validate`: 13 passed.
  `pnpm skills:check`: passed.
- `openspec validate auth-production-api-address --strict`: valid.
- `expo export --platform web` with `EXPO_PUBLIC_ENV=production`: exported with
  an `https://` address; failed with `http://` and with an empty one.

## Related artifacts

- [Proposal](../../openspec/changes/archive/2026-12-10-auth-production-api-address/proposal.md), [design](../../openspec/changes/archive/2026-12-10-auth-production-api-address/design.md), [tasks](../../openspec/changes/archive/2026-12-10-auth-production-api-address/tasks.md),
  [specification](../../openspec/specs/auth/spec.md)
- ADR: Not applicable. The rule is local to one module and easy to revert.

## Usage

Set `EXPO_PUBLIC_API_URL=https://...` for production builds.

## Implementation notes

The scheme is matched by text, not with `new URL`, whose behavior depends on the
runtime.
