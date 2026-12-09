## 1. SDD

- [x] 1.1 Review the notices and manager-home requirements against the approved S3-11 task and confirm the S3-09 contract assumptions before implementation.
- [x] 1.2 Confirm `develop` is still based on `c7b1533`, create `feat/s3-11-avisos-app`, and re-read the affected manager-home and route files if the base moved.
- [x] 1.3 Apply the `citi-distrilux-design` mobile guidance to the notices screen, notice rows, and shortcut in both light and dark schemes.

## 2. Red

- [x] 2.1 Write shared `describeUpdateTime` tests and move its existing tests without weakening them.
- [x] 2.2 Write notices schema and source tests for valid ordering, malformed envelopes, rejected records, sample-only-without-API, failed real requests, and no storage writes.
- [x] 2.3 Write hook tests for offline entry/drop/recovery, stale in-flight responses, foreground refresh, overlap prevention, retry, and updated time.
- [x] 2.4 Write screen and row tests for server text, loading/error/empty/offline/sample states, announcements, rejected counts, accessible rows, and status icons.
- [x] 2.5 Write shortcut and route tests for counts, focus gating, navigation/back behavior, direct entry, session redirects, and the additional URL-based HTTP mock responses.
- [x] 2.6 Run each narrow Jest command and confirm each new test fails on its expected assertion.

## 3. Green

- [x] 3.1 Move `describeUpdateTime` to `src/shared/utils` and update the manager-home import.
- [x] 3.2 Implement notice types, per-item Zod validation, sample data, and the API source.
- [x] 3.3 Implement the notice hook with online, foreground, abort, retry, and latest-read behavior.
- [x] 3.4 Implement the accessible notices screen and notice row using existing shared components and tokens.
- [x] 3.5 Add the focused notices shortcut, manager-home composition, and authenticated manager route; update endpoint-specific test helpers and affected request counts.
- [x] 3.6 Run the narrow tests for each implemented behavior and confirm they pass.

## 4. Refactor

- [x] 4.1 Refine structure without changing specified behavior; rerun affected tests and confirm they remain green.
- [x] 4.2 Review light/dark interface styling, token use, safe areas, accessibility announcements, and contrast with `citi-distrilux-design` and its relevant owner skills.

## 5. Consolidation

- [x] 5.1 Run the scoped verification commands in CI order: format check, typecheck, lint, serial Jest suite, serial coverage, tooling tests, strict OpenSpec validation, skills check, and export build because a route is added.
- [x] 5.2 Record the actual command outputs, the unverified device checks, the seller-name contract gap, sample-company naming, and dependency on back PR #57 for the PR description.
- [x] 5.3 Create `docs/changes/notices.md`; record ADR as not applicable because the change is local and reversible.
- [x] 5.4 Commit the implementation with `[task:S3-11]` in the Conventional Commit subject and request Gate 2 review. The first review returned FAIL; follow-up is tracked below.
- [x] 5.5 Address Gate 2 coverage findings for T03, T05, T07, T10, and T14 with zero-count, shortcut-error, HTTP error/retry, foreground-refresh success/failure, repeated-announcement, and light/dark token-contrast tests; rerun the applicable gates.
- [x] 5.6 Commit the Gate 2 remediation with `[task:S3-11]` in the Conventional Commit subject, request an independent re-review, and record its verdict and reviewed SHA in the approved prompt.
- [x] 5.7 Complete manual Android, iPhone, and web checks in light and dark schemes at two screen sizes, including TalkBack/VoiceOver announcements; the user confirmed completion and requested no screenshots in the PR.
