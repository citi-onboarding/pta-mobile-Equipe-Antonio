## 1. SDD

- [x] 1.1 Validate the deltas and confirm the boundaries for existing data and demonstrations.

## 2. Red

- [x] 2.1 Add focused examples for protected destinations, example notices, search, filters and demonstration behavior.

## 3. Green

- [x] 3.1 Adapt sign-in, dashboard and risk while preserving existing integrations.
- [x] 3.2 Implement customer records, customers, orders, triage and contracts.

## 4. Refactor

- [x] 4.1 Reuse controls and confirm the changed flows with focused tests.

## 5. Consolidation

- [x] 5.1 Run the full format, verify, coverage, build and doctor gates once across the combined delivery.
- [ ] 5.2 Compare both themes at 390 × 844 and another phone size in web and Android and report gaps. Follow-up: out of this delivery (S3-37 review, 2026-12-10).

Combined results and pending device and prototype comparisons are in the [delivery report](../../../docs/changes/manager-mobile-redesign.md).

## 6. Overview summary

- [x] 6.1 Red: date and greeting, single revenue summary, side-by-side customer figures.
- [x] 6.2 Green, after explicit confirmation.
- [x] 6.3 Refactor, after explicit confirmation.
- [ ] 6.4 Compare with the board in both appearances. Follow-up: out of this delivery (S3-37 review, 2026-12-10).

Red evidence (2026-12-08): the screen test file reports 7 failed, 65 passed. The 7 new examples fail because the date, greeting, summary sentence and new customer labels are absent and the comparison indicator still exists.

Green evidence (2026-12-08): the full Jest suite passes. Assertions about the previous labels and the separate comparison indicator were updated to the new summary.

Refactor evidence (2026-12-08): the comparison sentence moved next to the comparison rules and the new small helpers share one module; the full Jest suite still passes.

## 7. Overdue list from the summary

- [x] 7.1 Red: “Ver lista” under late customers.
- [x] 7.2 Green, after explicit confirmation.
- [x] 7.3 Refactor, after explicit confirmation.

Red evidence (2026-12-08): 1 failed, 72 passed; the late figure has no “Ver lista”. The two absence examples already pass and guard the next step.

Green evidence (2026-12-08): the full Jest suite passes (598). The scroll to the opened list was checked on web only, without an automated example.

Refactor evidence (2026-12-08): the open-and-scroll logic moved to a hook; the full Jest suite (598), lint and type check pass, and the scroll still reaches the end of the page on web.

## 8. Revenue history

- [x] 8.1 Red: history, normal range, legend and text alternative inside the revenue summary.
- [x] 8.2 Green, after explicit confirmation.
- [x] 8.3 Refactor, after explicit confirmation.
- [ ] 8.4 Compare with the board in both appearances. Follow-up: out of this delivery (S3-37 review, 2026-12-10).

Red evidence (2026-12-08): 5 failed, 74 passed; there is no history inside the summary and the pacing panel still exists. The retained-figures example already passes and guards the next step.

Green evidence (2026-12-08): the full Jest suite passes (604). The header-order example no longer lists the pacing panel, and the no-repeated-week example now looks for the dated period only.

Visual check so far (web, 390 × 844): the app in both appearances and the board in the dark one. The light board and Android remain, so 8.4 stays open.

Refactor evidence (2026-12-08): the legend and each bar's look are separate parts; the full Jest suite (604), lint and type check pass.

## 9. Weekly agenda

- [x] 9.1 Red: example subjects, handling, ordering rule, message preview and the count under the greeting.
- [x] 9.2 Green, after explicit confirmation.
- [x] 9.3 Refactor, after explicit confirmation.
- [ ] 9.4 Compare with the board in both appearances. Follow-up: out of this delivery (S3-37 review, 2026-12-10).

Red evidence (2026-12-08): 6 failed, 80 passed; there is no agenda summary under the greeting nor the new agenda. The retained-figures example already passes and guards the next step.

Green evidence (2026-12-08): the full Jest suite passes (611). The header-order example now includes the three customer headings of the agenda.

Visual check (web, 390 × 844): the agenda in both appearances and the message preview in the dark one. The preview first rendered unthemed because a modal sits outside the themed root; it now sets the theme itself, with no automated example for that. The comparison with the board stays open (9.4).

Refactor evidence (2026-12-08): the card's actions and decorative badges are shared parts; the full Jest suite (611), lint and type check pass.

## 10. Sales analysis

- [x] 10.1 Red: both groupings, comparisons, one choice at a time and unattributed revenue.
- [x] 10.2 Green, after explicit confirmation.
- [x] 10.3 Refactor, after explicit confirmation.
- [ ] 10.4 Compare with the board in both appearances. Follow-up: out of this delivery (S3-37 review, 2026-12-10).

Red evidence (2026-12-08): the 7 new examples fail because the new analysis block does not exist; the earlier examples in the screen file pass.

Green evidence (2026-12-08): the full Jest suite passes (618); lint, type check, format, tooling tests (29) and OpenSpec validation pass.

Visual check (web, 390 × 844): both groupings and the seller sheet in the dark appearance, a chosen seller in both. The bars and the previous-week outline have no automated example. The state choice was exercised only by tests. The comparison with the board stays open (10.4).

Refactor evidence (2026-12-08): the filter and the message preview share one bottom sheet, both groupings come from one list and the two comparison texts share their rounding. The full Jest suite (618), lint, type check, format, tooling tests and OpenSpec validation pass. In the web app the state choice and both sheets were exercised in the dark appearance.

## 11. Week details boxes and overdue customers

- [x] 11.1 Red: boxes, opening and closing, position indicator, ages of the overdue amount.
- [x] 11.2 Green, after explicit confirmation.
- [x] 11.3 Refactor, after explicit confirmation.
- [ ] 11.4 Compare with the board in both appearances, including the swipe and the opening motion. Follow-up: out of this delivery (S3-37 review, 2026-12-10).

Out of this section: “Falar com os vendedores” and the overdue list screen it opens, the at-risk dots, and the synchronization line with its refresh button.

Red evidence (2026-12-08): 29 failed, 81 passed in the screen file, because the boxes and the age split do not exist. The agenda, sales analysis, overdue list and header-order examples now open a box first. The two retained-figures examples already pass and guard the next step. A closed box's preview is expected to stay out of the screen reader's header list.

Green evidence (2026-12-08): the full Jest suite passes (635); lint, type check, format, tooling tests and OpenSpec validation pass. The separate overdue panel and its scrolling hook were removed.

Visual check (web, 390 × 844): the rail, indicator and closed boxes in both appearances, the open sales box with its filter sheet in the dark one, and the open overdue box in both. The position is kept after closing a box. Not checked: swiping with a finger and snapping (the web build does not snap), the opening motion, the back button on Android. The opening motion is a plain zoom, not the board's growth from the box, and there is no closing motion beyond the fade (11.4).

Refactor evidence (2026-12-08): the open box and the bottom sheet share one themed modal, decorative marks share one set of accessibility props, and each late customer is its own part. The full Jest suite (635), lint, type check, format, tooling tests and OpenSpec validation pass. In the web app the agenda box and the message over it look as before in the dark appearance.

## 12. Remaining work (2026-12-08)

- [x] 12.1a Overview: revenue card gradient and change arrow, “Resumo da semana”, at-risk dots, synchronization line with refresh.
- [ ] 12.1b Overview: agenda purchase strip and “Ver ficha” (needs the customer sheet, block 6). Follow-up: out of this delivery (S3-37 review, 2026-12-10).
- [ ] 12.2 Overview: box growth and shrink motion, “Falar com os vendedores” with its overdue list screen, example notice size in the agenda preview. Follow-up: out of this delivery (S3-37 review, 2026-12-10).
- [x] 12.3a At-risk customers: summary line, segmented band, grouping by seller and the message demonstration.
- [x] 12.3c Sign-in page: heading on the page, help line, scene across the foot.
- [x] 12.3d Customers search and orders cards.
- [x] 12.3e Triage and contracts.
- [x] 12.3b Customer sheet: back link, chips, month labels.
- [ ] 12.3f Sheet still missing: connected points, overdue titles list, “Falar com” card. Follow-up: out of this delivery (S3-37 review, 2026-12-10).
- [ ] 12.4 Shared filters, drawer icons and footer, eyebrow texts. Follow-up: out of this delivery (S3-37 review, 2026-12-10).
- [ ] 12.5 Android and iOS, finger swipe and back button, coverage, build, doctor, change documents, the web warning about `accessible`. Follow-up: out of this delivery (S3-37 review, 2026-12-10).
- [ ] 12.6 Polish from the released web: [x] moving sign-in scene with pause; [x] enter fade on every page (the menu veil already fades); [x] bars that grow (overdue strip, agenda progress); [x] sign-in opening sequence (zoom on the road, pull back, logo rises, form fades in); [x] realistic city on the sign-in scene (web city port); [x] window that grows (bottom sheet grows and shrinks, 240 ms); [x] press feedback (inset ring; loading keeps the native spinner). Follow-up: out of this delivery (S3-37 review, 2026-12-10).

## 13. Review corrections (S3-37, 2026-12-10)

The items left open above are follow-up work outside this delivery; none of them blocks the merge. The manual check on Android remains a merge condition of the review.

- [x] 13.1 Example data with invented names and codes only, guarded by an allowlist test.
- [x] 13.2 Sign-in opening tests on a fake clock; the invisible form stays out of the screen reader and of touch while the opening plays, and the opening plays once per app run.
- [x] 13.3 The example revenue history appears only beside example figures, never beside a validated reading.
- [x] 13.4 One `copyText` in `src/shared/utils`; on a phone the action reads “Compartilhar” and the notice claims no copy or share.
- [x] 13.5 The contract situation rule is marked as demonstration only; real contracts show the portal's `situation`.
- [x] 13.6 The message dialog no longer promises a record, and the signature stays “Gerência” while the session carries no name.
- [x] 13.7 The menu lists only Painel and Clientes em risco; the example boards stay in the code and say “Simulação” when opened by address.

## 14. Weekly agenda from the portal (2026-12-11)

- [x] 14.1 Read `GET /api/v1/contracts` with the overview, validated as the web portal validates it; a failure leaves only the agenda unbuilt.
- [x] 14.2 Build the agenda as the web portal does for the manager: one subject per customer, the same groups, tie-breaks and five-subject cut, the same chips, sentences and seller message.
- [x] 14.3 Loading, failure with “Tentar de novo” and no-subject states; the count under the greeting counts every subject and says nothing at zero; no example notice beside a validated reading.
- [x] 14.4 Keep the example agenda beside example figures only.

Red evidence (2026-12-11): the new agenda, API and integration tests failed before the change (missing agenda module; no contracts reading; the overview listed the three example subjects instead of the portal's).
