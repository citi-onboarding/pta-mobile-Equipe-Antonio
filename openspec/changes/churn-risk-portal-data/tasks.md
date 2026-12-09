## 1. SDD and contract

- [x] 1.1 Confirm the active S3-01 API contract and current branch baseline without reading sibling repositories.
- [x] 1.2 Map every specified scenario to a test and confirm the focused commands before the first Red phase.

## 2. Red — list source and validation

- [x] 2.1 Write tests for summary validation, source selection, authenticated request behavior, malformed envelope failure, invalid record omission, and sample-only-without-API behavior.
- [x] 2.2 Run the narrow source and schema tests and capture the expected assertion failures.

## 3. Green — list source and validation

- [x] 3.1 Implement the shared summary schema, portal adapter, and call-time real/sample source selection.
- [x] 3.2 Run the focused tests and make the source contract pass.

## 4. Red — list states

- [x] 4.1 Write hook and screen tests for server counts, calculation date, provisional notice, empty/error states, offline announcement, reconnect, and stale request cancellation.
- [x] 4.2 Run the narrow hook and screen tests and capture the expected assertion failures.

## 5. Green and Refactor — list states

- [x] 5.1 Implement offline-aware reads, retry behavior, shared summary display, and accessible offline feedback.
- [x] 5.2 Run the focused suite and refactor without changing the tested behavior.

## 6. Red — home aggregates and card

- [x] 6.1 Write tests for independent risk request failure, authoritative counts, calculation date, provisional notice, and absence of sample cards during loading/error.
- [x] 6.2 Run the narrow home API, screen, and integration tests and capture the expected assertion failures.

## 7. Green and Refactor — home aggregates and card

- [x] 7.1 Add the isolated risk summary request and token-based risk card, removing sample risk injection.
- [x] 7.2 Run the focused suite and refactor while preserving the assertions.

## 8. Red — offline aggregate storage

- [x] 8.1 Write tests for version 3 risk aggregates, strict rejection of version 2 and malformed records, stored/offline display, null-risk omission, and erasure on sign-out.
- [x] 8.2 Run the narrow storage and offline integration tests and capture the expected assertion failures.

## 9. Green and Refactor — offline aggregate storage

- [x] 9.1 Store only approved risk aggregates and render the stored risk card in offline restoration and transport fallback.
- [x] 9.2 Run the focused suite and refactor without changing behavior.

## 10. Red / Green — route and session coverage

- [x] 10.1 Update route/session tests to queue the portal response and prove authenticated navigation and 401 handling without weakening unrelated assertions.
- [x] 10.2 Run the route and session tests and implement only the behavior they require.

## 11. Consolidation

- [ ] 11.1 Review the interface against the DistriLux mobile identity in light and dark themes; check Android, iOS, and web at two sizes where devices are available and document anything not verified.
- [x] 11.2 Update ADR-0004 with the approved aggregate exception and strict privacy boundary.
- [x] 11.3 Run the prescribed format, type, lint, serial Jest, coverage, tooling, and strict OpenSpec gates; retain actual output.
- [ ] 11.4 Write the change summary, prepare the PR description with the research plan, decisions, trade-offs, and device evidence, and leave archive/merge for the authorized workflow.
