## 1. SDD

- [x] 1.1 Create the `auth` proposal, capability specification, design and task list for S1-09. Record the Gate 1 exception, offline decision and server-detected expiry.
- [x] 1.2 Record Antonio's pre-implementation reading, the manager's approval and the one-hour pairing with Bruno and Antonio. The requester confirmed all three.
- [x] 1.3 Confirm S1-08 PR #4 and use its head commit in the local integration worktree for route testing.
- [x] 1.4 Record the requester's approval to use the current tokens locally and leave the v2 adaptation to the separate design migration.

## 2. Red

- [x] 2.1 With the developer, write failing Jest tests for manager sign-in, role denial, validation, transport errors, accessible feedback and single submission. Fake the API at the fetch boundary.
- [x] 2.2 Cover native persistence, restart, failed storage operations, role revalidation, browser reload and Bearer scoping using the route, provider and storage suites.
- [x] 2.3 Write the Red cases for offline restoration without a snapshot, preservation of already loaded data and its timestamp, retry and reconnect, three expiry detection points and stale unauthorized responses.
- [x] 2.4 Write and run real-route tests for both manager destinations, direct links, post-expiry history and home-to-risk navigation using S1-08 PR #4.
- [x] 2.5 Run the relevant focused tests and record the Red evidence before requesting explicit confirmation for Green. On the S1-08 base, all four existing navigation cases passed and the three new access cases failed on the missing guard.
- [x] 2.6 Run the focused Red suite for the login hook: field validation, duplicate submission, session persistence and retry behavior.

## 3. Green

- [x] 3.1 Implement and verify the manager-only API boundary and secure token storage. Install and pin the Expo-compatible SecureStore dependency.
- [x] 3.2 Integrate the session provider, authenticated transport, session restoration, offline session state, foreground handling and invalidation. Verify them independently of UI routes.
- [x] 3.3 Implement the login hook and rerun the focused Red suite.
- [x] 3.4 Integrate the protected routes on the S1-08 worktree and build the login and offline feedback UI with the current tokens. The five focused suites passed all 50 tests.

## 4. Refactor

- [x] 4.1 Request the original task from the user and review the implementation and tests against all nine checklist items.
- [x] 4.2 Consolidate test setup, add regressions for clearing denied credentials and reconnecting during validation, and verify the transport scenarios. The four regression suites passed 52 tests after the fixes.

## 5. Consolidation

- [x] 5.1 Run the formatting, verification, coverage, export and doctor commands. Record results, including the baseline Expo patch mismatch reported by doctor.
- [x] 5.2 Verify web login and access at 390 and 1280 px, including keyboard focus, password masking and reloading a protected link. The current token use is the agreed interim design.
- [x] 5.3 Exercise the manager and seller acceptance journeys on a physical device in Expo Go and record the result.
- [x] 5.4 Record the proposed session ADR and validation in the change summary. Complete the independent Gate 2 review.
- [x] 5.5 Send the S1-09 pull request to `develop` for Antonio (reviewer and approver) after resolving the integration base, with the Gate 1 exception and native rebuild requirement.

## 6. Final review fixes

- [x] 6.1 SDD: update proposal, specification and design for the review findings (offline startup, unreadable validation answer, retry feedback, spoken errors, back navigation).
- [x] 6.2 Red: write the failing tests for the findings and the guards for the stack navigation, and record the output.
- [x] 6.3 Green: implement the fixes and rerun the same command.
- [x] 6.4 Refactor, or record that none is needed.
- [x] 6.5 Run formatting, typecheck, lint, tests with coverage, `spec:validate`, export and doctor.
- [x] 6.6 Review the interface with `citi-distrilux-design` in light and dark color schemes.
- [x] 6.7 Update the change summary, architecture documents, README and ADR-0002.

## 7. Sign out (S2-18)

- [x] 7.1 SDD: add sign-out to the proposal, specification and design, correct the documented session length, and validate the change strictly.
- [x] 7.2 Red: with the developer, write the failing tests for the revocation service, the provider sign-out, the sign-out hook, the sign-out bar and the real routes, and record the output of each slice.
- [x] 7.3 Red: include the guards for design decisions: a response whose body stalls past the three-second deadline, and the bottom safe-area inset together with the no-literal-colors scan of the auth feature.
- [x] 7.4 Green: implement each slice with the minimum code and rerun the same command.
- [x] 7.5 Refactor, or record that none is needed.
- [x] 7.6 Review the interface with `citi-distrilux-design` in light and dark color schemes.
- [x] 7.7 Consolidation: update the change summary, README and folder structure, and check that no mention of the old session length remains.
- [x] 7.8 Consolidation: have the user check sign-out on a physical device and on web, including an unreachable API, and record the result.
- [x] 7.9 Consolidation: run formatting, typecheck, lint, tests with coverage, tooling tests, `spec:validate`, skills check, export and doctor.

## 8. Sign-out that cannot remove the token (S2-18 review)

- [x] 8.1 SDD: revise the specification, design and proposal after the pull request review, with the behavior and residual risks approved by Kaio and Antonio, and validate strictly.
- [x] 8.2 Red: with the developer, write the failing tests for the provider, the failure notice and the real routes, including the restart with the token still stored, and record the output.
- [x] 8.3 Green: implement each slice with the minimum code and rerun the same command.
- [x] 8.4 Refactor, or record that none is needed.
- [x] 8.5 Review the failure notice with `citi-distrilux-design` in light and dark color schemes.
- [x] 8.6 Consolidation: update the change summary, have the user repeat sign-out on the device, and run the gates.

## 9. Merge with the S2-17 manager home (Antonio's review)

- [x] 9.1 Merge `develop` (S2-17), keep both the expired-session notice and sign-out in the provider and the sign-in route, queue the home readings in the sign-out route tests, and cover a 401 while signing out without the expired-session notice, with the red output recorded in the pull request.
