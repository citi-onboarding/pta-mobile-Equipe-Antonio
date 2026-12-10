## Context

`src/config/env.ts` is evaluated once, when the first module imports it, and every request reads its address from there. `required()` already exists and is unused.

## Goals / Non-Goals

**Goals:** enforce the rule in one place, at start-up. **Non-Goals:** see `proposal.md`.

## Decisions

- Fail at start-up (task owner, 2026-12-10), not at the first request: a misconfigured build is found before anyone types a password. Rejected: keeping the app running with `hasConfiguredApi` false, which hides the mistake.
- Reuse `required()` for the missing address.
- Test the scheme with a case-insensitive `^https://` match. Rejected: `new URL(value).protocol`, which depends on the URL implementation of each runtime and needs its own error handling to name the variable.

## Risks / Trade-offs

- A production build or local `.env` with `EXPO_PUBLIC_ENV=production` and no HTTPS address no longer starts → intended; documented in `README.md` and `.env.example`.
- A build that omits `EXPO_PUBLIC_ENV` is not protected → outside this change.
