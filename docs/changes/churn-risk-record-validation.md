---
change_id: churn-risk-record-validation
date: 2026-12-07
status: in-progress
owners: [Kaio Ruan da Silva Barros]
tags: [mobile, manager-app, us-016, rn-18, rn-20, s2-30]
related_adrs: []
openspec_change: openspec/changes/churn-risk-record-validation/
---

# Check churn-risk records before they reach the list

## Objective

Make the list of customers at churn risk ready for real records (F27): a record without a seller must not break the list, and a record with an unknown band must not disappear silently. Long lists must stay light, and TalkBack and VoiceOver must announce the loading state.

## Change made

- `src/features/churn-risk/schemas.ts` holds the Zod schema of `ChurnRiskRecord` and `parseChurnRiskRecords(input)`, which checks each record on its own with `safeParse` and returns `{ records, rejected }`. The fields it checks:
  - customer and seller identifiers and names must not be blank (not trimmed);
  - the active flag is a boolean;
  - the band is exactly `high`, `medium` or `low`;
  - the reason must not be blank;
  - the date passes `z.iso.date()`, which rejects days that do not exist.

  Unknown fields are dropped. An answer that is not a list throws, and the read fails.

- `ChurnRiskReading` and the success state carry `rejected`. The sample source passes its records through the same check.
- The hook keeps its date guard for a source that skips the check (design D4). It covers the date only. Its tests were renamed to say so.
- The screen is a `FlatList`:
  - the back control, title, loading, error, counts and notices form the header;
  - rows are keyed by customer identifier;
  - the empty message appears only on success.
- The left-out notice uses the caution tone and icon of "dados de exemplo".
- An effect announces "Carregando clientes em risco…" each time the list enters the loading state.

## Resulting behavior

- A record without a seller is left out: two valid customers at high risk and one bad record show "2 alto · 0 médio" and "1 registro com problema não aparece", without breaking.
- Unknown ("critical") and upper-case ("HIGH") bands are left out and counted: "2 registros com problema não aparecem".
- A blank or missing field, a non-boolean active flag, or a value that is not a record is left out and counted.
- A calculation date such as "2026-02-30", "23/11/2026" or one with a time leaves only that record out, with no error.
- When every record is left out, the list shows "Nenhum cliente em risco agora" and the notice.
- When nothing is left out, including the sample list, there is no notice. There is none while loading or after a failed read either.
- A rejected record never replaces a valid older record of the same customer.
- An answer without a list of records is still a failed read, with the retry action.
- Sixty customers at risk show "60 alto · 0 médio", and only the first rows are drawn before scrolling.
- TalkBack and VoiceOver hear "Carregando clientes em risco…" once per read, on opening and on retry.
- Each row keeps "calculado em DD/MM/AAAA" (task S2-30, decision D2).

## Impact

- Navigation and deep links: none. API: none yet; the schema is the shape the F27 adapter has to deliver.
- Platforms: Android, iOS and web share the code. On the web, `announceForAccessibility` does nothing in react-native-web 0.21.4, so the loading announcement is native only (out of the task's scope).
- JavaScript only: no dependency, config plugin, permission or `app.json` change. Rollback is reverting the commits.
- Security and privacy:
  - nothing is stored on the device (`SecureStore.setItemAsync` is not called);
  - the notice shows a count, never the content of a rejected record;
  - test data stays fictional.

## Validations executed

On commit `6a3ef1f`, with Node 24.23.0 and pnpm 10.24.0:

- Record check, Red: `pnpm test src/features/churn-risk/__tests__/schemas.test.ts src/features/churn-risk/__tests__/source.test.ts` → `Tests: 24 failed, 10 passed, 34 total`, on assertions (for example `Expected: 1 / Received: 0`, `Received function did not throw`). The minimal sketch accepted every record.
  - Green: `pnpm test src/features/churn-risk` → `Tests: 95 passed, 95 total`.
- List and screen, Red: `pnpm test src/features/churn-risk` → `Tests: 12 failed, 97 passed, 109 total`, on assertions (`Unable to find an element with text: 1 registro com problema não aparece`, `Expected: < 60 / Received: 60`, the announcement calls).
  - Green: `Tests: 109 passed, 109 total`.
  - `pnpm test test/__tests__` → `Tests: 137 passed, 137 total`.
- `pnpm format:check` → `All matched files use Prettier code style!`
- `pnpm verify`:
  - typecheck, lint, `Test Suites: 47 passed, 47 total`, `Tests: 564 passed, 564 total`;
  - tooling `ℹ pass 29`;
  - `openspec validate --all --strict` → `Totals: 8 passed, 0 failed (8 items)`;
  - skills check ok.
- `pnpm test:coverage --runInBand` → `Tests: 564 passed, 564 total`. All files `97.65` statements / `94.72` branches; `schemas.ts`, `churn-risk-screen.tsx` and `use-churn-risk.ts` `100` on every metric.

PR review, 07/12/2026:

- With the React Compiler now enabled in Jest (see `manager-home-return-refresh`), the churn-risk tests pass unchanged: `pnpm verify` → `Tests: 566 passed, 566 total`.
- Web export in headless Chromium, scripted by Claude Code for the reviewer, with a fictional API: the sample list in light and dark at 390 px and dark at 320 px, no horizontal overflow and no console errors. The left-out notice is covered by tests only, since the sample has no rejected record.
- By hand on `0a68b97`, 07/12/2026, reported as passing by the PR reviewer: the TalkBack loading announcement on Android. The author reported an iPhone check, VoiceOver included, in the pull request.

## Related artifacts

- Proposal: `openspec/changes/churn-risk-record-validation/proposal.md`
- Specification: `openspec/changes/churn-risk-record-validation/specs/churn-risk/spec.md`
- Design: `openspec/changes/churn-risk-record-validation/design.md`
- Tasks: `openspec/changes/churn-risk-record-validation/tasks.md`
- ADR: Not applicable.
  - The check mirrors the existing `ChurnRiskRecord` type inside one feature and is reversible by reverting the commits.
  - The durable contract of the records belongs to the portal API in F27, where the back's OpenAPI will own it.
  - The change adds no dependency, since Zod is already pinned, and stores nothing.

## Usage

A future source builds its reading with `{ ...parseChurnRiskRecords(raw), isSample }`. The list shows the valid records and the count of the others.

## Implementation notes

- Archive this change after `churn-risk`: its MODIFIED requirements build on that change, which is not archived yet.
- In tests, the `FlatList` draws only its first batch, so row counts above ten need the long-list test's approach.
