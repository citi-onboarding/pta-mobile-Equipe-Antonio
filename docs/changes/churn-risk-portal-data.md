---
change_id: churn-risk-portal-data
date: 2026-12-08
status: in-progress
owners: [Bruno Rodrigues]
tags: [mobile, manager-app, us-016, rn-18, rn-20, s3-08]
related_adrs: [ADR-0004]
openspec_change: openspec/changes/churn-risk-portal-data/
---

# Real churn-risk customers in the manager app

## Objective

Complete the manager app's F16 risk experience with portal-backed high and medium counts and a validated at-risk customer list, while showing when the score was calculated and when it is provisional.

## Change made

- Added the shared Zod summary contract and authenticated `GET /api/v1/churn-risk` adapter. The list maps portal fields into the existing record validator; malformed records are omitted and counted, while server counts remain authoritative.
- The list selects the portal source at call time when the API is configured. It uses sample records only when there is no configured API; a real request failure never falls back to sample data.
- The manager home makes an isolated third request for risk aggregates. A risk failure leaves revenue and overdue readings available and displays an unavailable risk card.
- Added a shared risk card with the approved count wording, scoring date, and provisional-score notice. Removed the sample risk card from home loading and error states.
- Added an accessible offline list state that cancels and invalidates an active read. Bumped the encrypted figures record to version 3 and stores only high and medium counts, scoring date, and source with the existing expiry and erasure rules.

## Resulting behavior

- With a configured API, the home card and list use server high and medium counts; the list preserves server order and omits low-band and invalid rows.
- The home card and list show `calculado em DD/MM/AAAA`. A `days_rule` reading also shows `Nota provisória: dias sem comprar`.
- When the API is not configured, the list may show its labeled sample data. A configured API error shows a retry state and never displays samples as real data.
- Without connectivity, the list announces `Conecte-se para ver os clientes em risco` and shows no rows or counts. The home recovery view can show the last stored risk aggregates with their date and provisional notice.
- Only aggregate risk fields are persisted; no customer name, code, or row is stored. Version 2 offline records are rejected until a successful reading writes version 3.

## Impact

- API and navigation: consumes the existing authenticated S3-01 endpoint; no server change, new route, or navigation change.
- Data and privacy: the server remains responsible for role authorization and scoring. The existing strict, expiring offline record gains four approved aggregate fields; its version change discards version 2 records.
- Platforms and release: shared JavaScript behavior for Android, iOS, and web. No dependency, permission, native configuration, or native build change.
- Risks: the third request can add up to the HTTP client's 15-second timeout to a home read; failure is isolated. Home and list are separate reads and can straddle a server recalculation. Both are documented accepted trade-offs.
- Manual device checks on Android, iPhone, and web, including both themes and two sizes, have not been performed in this session.

## Validations executed

| Command                                                                       | Actual result                                                                                                                                                                                                                                                                                                               |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npx -y pnpm@10.24.0 install --frozen-lockfile`                               | Could not reach `https://registry.npmjs.org/pnpm`: `getaddrinfo EAI_AGAIN`.                                                                                                                                                                                                                                                 |
| `corepack pnpm install --offline --frozen-lockfile`                           | `Lockfile is up to date, resolution step is skipped`; `Progress: resolved 0, reused 56, downloaded 0, added 0`; `Done in 1.9s using pnpm v10.24.0`. The `prepare` hook printed `error: could not lock config file .git/config: Read-only file system`, then synchronized the skill mirror; the command exited successfully. |
| `corepack pnpm format:check`                                                  | `All matched files use Prettier code style!`                                                                                                                                                                                                                                                                                |
| `corepack pnpm typecheck`                                                     | `tsc --noEmit` exited with code 0.                                                                                                                                                                                                                                                                                          |
| `corepack pnpm lint`                                                          | `eslint . --max-warnings=0` exited with code 0.                                                                                                                                                                                                                                                                             |
| `NODE_OPTIONS=--max-old-space-size=3072 node_modules/.bin/jest -i`            | `Test Suites: 48 passed, 48 total`; `Tests: 603 passed, 603 total`. Jest later printed its open-handle warning: it did not exit one second after the test run.                                                                                                                                                              |
| `NODE_OPTIONS=--max-old-space-size=3072 node_modules/.bin/jest --coverage -i` | `Test Suites: 48 passed, 48 total`; `Tests: 603 passed, 603 total`; totals: 97.54% statements, 94.31% branches, 96.75% functions, 98.58% lines. Jest printed the same open-handle warning.                                                                                                                                  |
| `corepack pnpm test:tooling`                                                  | `ℹ tests 29`; `ℹ pass 29`; `ℹ fail 0`. The gate needed an unsandboxed retry because Node could not spawn the read-only `git ls-files` subprocess under the sandbox (`EPERM`).                                                                                                                                               |
| `corepack pnpm spec:validate`                                                 | `Totals: 9 passed, 0 failed (9 items)`.                                                                                                                                                                                                                                                                                     |
| `corepack pnpm exec openspec validate churn-risk-portal-data --strict`        | `Change 'churn-risk-portal-data' is valid`.                                                                                                                                                                                                                                                                                 |
| `corepack pnpm skills:check`                                                  | `17 skills` mirrored, `6 skills openspec-*` in both targets, and skills discoverable by Claude Code and Codex.                                                                                                                                                                                                              |

## Related artifacts

- Proposal: [openspec/changes/churn-risk-portal-data/proposal.md](../../openspec/changes/churn-risk-portal-data/proposal.md)
- Specifications: `openspec/changes/churn-risk-portal-data/specs/` (`churn-risk`, `churn-risk-record-validation`, `manager-home`, and `auth`)
- Design: [openspec/changes/churn-risk-portal-data/design.md](../../openspec/changes/churn-risk-portal-data/design.md)
- Tasks: [openspec/changes/churn-risk-portal-data/tasks.md](../../openspec/changes/churn-risk-portal-data/tasks.md)
- ADR: [ADR-0004](../adr/0004-mobile-offline-figures.md), updated with the approved aggregate exception.

## Usage

Open the manager home with an authenticated session and configured API. The risk card opens the portal-backed list. With no connection, the list explains that a connection is required; the offline home view can show a recent stored aggregate reading.

## Implementation notes

- Gate 1: PASS, round 1, one reviewer, 2026-12-08. Gate 2 code review: PASS, round 1, one independent reviewer, 2026-12-08. The reviewed SHA is recorded in `prompts/S3-08.md`; no PR has been opened.
- The PR should include the research plan from the task context, the three decisions taken during the task (offline aggregate storage, authoritative server counts, and `9 alto · 14 médio` wording), and the accepted risks above. Call out that aggregate storage extends the original task statement and is recorded in ADR-0004 D-A.
- PR #14 (S3-11) overlaps the home screen and dashboard test mocks; whichever change lands second must rebase and retain both behaviors. No Android, iPhone, or web device verification was performed here.
- Archive and merge are not part of this change-document step.
