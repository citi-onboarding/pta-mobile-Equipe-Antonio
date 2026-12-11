## 1. SDD

- [x] 1.1 Create `test/s3-44-app-no-aparelho` from `develop` and write the proposal, design, spec deltas and tasks.

## 2. Reads covered (commit 1)

- [x] 2.1 Add service and hook tests for the failure and lifecycle paths of the four reads (T03, T05-T09), each seen failing once against a temporary mutation.
- [x] 2.2 Record S3-44-A1 (T01, T02) and S3-44-A2 (T10) as expected failures, each first run as a plain test.

## 3. S3-44-A1 (commit 2)

- [x] 3.1 Write T04 and see it fail.
- [x] 3.2 Adapt a blank or null seller to "Sem vendedor"; adjust the seller group and the row; make T01 and T02 plain tests.

## 4. S3-44-A2 (commit 3)

- [x] 4.1 Write T11-T14 and see them fail.
- [x] 4.2 Add the notices provider and the `reuseSharedReading` option, mount the provider in the manager layout, make T10 a plain test and update the navigation request counts.
- [ ] 4.3 Check the "Sem vendedor" group and row and the notices list in light and dark with `citi-distrilux-design` (tokens only); report device and web checks by hand as not done when they cannot be done. Not done: the light and dark check by hand was not run (review of 2026-12-11).
- [x] 4.4 Review 19.1: reuse the shared reading only while it is under 5 minutes old; prove it, and that sign-out and a 401 drop it, through the real manager layout (`notices-navigation.test.tsx`, `shared-reading.test.tsx`).

## 5. Consolidation (commit 4)

- [x] 5.1 Run format check, typecheck, lint, serial Jest, tooling tests, strict OpenSpec validation, skills check, serial coverage and the export build.
- [x] 5.2 Write `docs/changes/risk-without-seller-and-shared-notices.md`. Do not archive.
