## 1. SDD

- [x] 1.1 Review the S2-17 prompt, S1-16 API schema, existing manager-home specifications, and Portao 1 verdict; validate this OpenSpec change strictly.

## 2. Red

- [x] 2.1 Add HTTP-boundary tests for both complete response schemas, portal URL and bearer token, invalid cents/date/duplicate customer, and empty overdue list; run them to assertion failure.
- [x] 2.2 Add screen and hook tests for initial loading, real values, risk sample marking, one-decimal comparison, failed initial load, retry, failed refresh, out-of-order refresh and update time; run them to assertion failure.
- [x] 2.3 Add a session test for dashboard 401 that checks SecureStore deletion, login transition and expired-session message; run it to assertion failure.

## 3. Green

- [x] 3.1 Add the exact Zod dependency and the feature API service with validation through the existing HTTP client; pass the boundary tests.
- [x] 3.2 Implement the hook and presentational screen states, retaining the prior complete pair on failed refresh; pass screen and hook tests.
- [x] 3.3 Add expired-session reason to the provider and feedback on login; pass the 401 test and existing auth tests.

## 4. Refactor

- [x] 4.1 Simplify duplication in the feature without changing behavior; rerun all affected tests.
- [ ] 4.2 Review new copy, control labels, token use, and layout with `citi-distrilux-design` in light and dark schemes.

## 5. Consolidation

- [x] 5.1 Update README and change summary; evaluate an ADR against `docs/adr/README.md`.
- [x] 5.2 Run `pnpm format:check`, `pnpm verify` (typecheck, lint, tests, strict OpenSpec and skills), `pnpm test:coverage`, `pnpm build`, and `pnpm run doctor`; record actual output.
- [ ] 5.3 Check Android Expo Go 58 and web at two sizes in light and dark schemes; test against the deployed API or local S1-16 back and record what actually ran.
- [x] 5.4 Obtain independent Portao 2 diff review and prepare the PR body from `.github/pull_request_template.md`, including the plan and evidence, without pushing or opening the PR.

## 6. Review corrections (S2-17 review, 03/12/2026)

- [x] 6.1 Accept a valid closed week other than the one the phone computes, keeping only the Monday-to-Sunday format check; replace the stale-week rejection test with one that fixes the clock at 10/12/2026 and expects the server's week 23/11 to 29/11. Keep `lastClosedWeek` and its test for S2-19.
- [x] 6.2 Accept any safe integer in `overdueCents` and `amountCents`, as the portal and the web do; test a -5000 cent receivable at the API boundary and on the screen.
- [x] 6.3 Cover the expired-session notice: 401 on opening, another role, and signing in again. Tests only.
- [x] 6.4 Announce the load and refresh errors to the screen reader, once per failure.
- [x] 6.5 Update this specification and the change summary; rerun `pnpm verify`, `pnpm test:coverage --runInBand`, `pnpm build`, and the suite with the clock at 08/12/2026.
- [ ] 6.6 Check the home on Android against the homologation API with real numbers (manual check by the reviewer).
