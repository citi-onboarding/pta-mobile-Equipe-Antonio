Each group is one phase of the CITi flow. Work moves in slices (one commit each): A calendar date and eligibility rules, B source and feature hook, C list, badge and tokens, D route, back navigation and overview indicator, E change summary. The agreed decisions (integration in this pull request, 3 high and 2 medium, route `/churn-risk`) are in `proposal.md`.

## 1. SDD

- [x] 1.1 Write the proposal, specification and design, tracing the task checklist and US-016 AC2, and documenting the calculation date's representation and display (design D2)
- [x] 1.2 Validate with `pnpm spec:validate`
- [x] 1.3 Record the owner's decisions on integration timing, demo counts and route path before turning the affected scenarios into tests

## 2. Red

- [x] 2.1 A — Developer writes failing tests for `formatCalendarDate` (day and month with two digits, leap day, impossible date, malformed string) and for `selectAtRisk` (high before medium, supplied order kept inside a band, low and inactive left out, duplicates reduced to the latest date, the latest record deciding eligibility, a duplicate keeping its first position, counts)
- [x] 2.2 B — Developer writes failing tests for the sample source (first record, 3 high and 2 medium, fictional ids and names, `isSample`) and for `useChurnRisk` (loading, success, empty, error, retry success, retry failure, a late read ignored), with sources the test resolves or rejects by hand. No unmount test: under React 19 a read that settles after unmount leaves nothing observable, so such a test would pass with or without the guard; the late-read test covers the same guard
- [x] 2.3 C — Developer writes failing tests for the list: "dados de exemplo", the first row, badge text and distinct token classes, "calculado em", counts, every state with its texts, the spoken row, the labeled retry and back buttons, the title as a header, the alert, long reasons, the system bars; a failing check that the feature has no literal colors; a failing test for the `accessibilityLabel` of the shared `Button`
- [x] 2.4 D — Developer writes failing tests for the overview indicator (a labeled button that forwards its intent, the other indicators untouched) and the navigation test: open from the indicator, same counts, back control, system back, back without history

## 3. Green

- [x] 3.1 A — Implement `formatCalendarDate` in `src/shared/utils/time.ts` and `src/features/churn-risk/select-at-risk.ts`, with `types.ts`
- [x] 3.2 B — Implement `sample-data.ts`, `source.ts` and `hooks/use-churn-risk.ts`
- [x] 3.3 C — Add the four `risk` tokens; implement the band badge, the row and the screen; add the optional `accessibilityLabel` to the shared `Button`; export the screen from `index.ts`
- [x] 3.4 D — Add `src/app/churn-risk.tsx`; keep the root `Slot`, which already keeps a back history (design D7); make the overview's risk indicator pressable and point `src/app/index.tsx` at the route

## 4. Refactor

- [x] 4.1 Refactor each slice with its tests green before and after
- [x] 4.2 Update the documents that describe the layout (`docs/architecture/folder-structure.md`, `AGENTS.md` only if a rule it states changed) and the `manager-home` change summary line that says the risk list is out of scope. Done: `folder-structure.md` updated; `AGENTS.md` unchanged (no rule changed); the `manager-home` change summary has no line calling the risk list out of scope and stays a correct record of that change

## 5. Consolidation

- [x] 5.1 Run `pnpm format:check`, `pnpm verify`, `pnpm test:coverage` on each slice, and `pnpm spec:validate` and `pnpm build` on the final branch (a route changes); `pnpm run doctor` is not needed: no dependency or `app.json` change
- [x] 5.2 Check on Android and on the web at two sizes (360 and 390 px wide): navigation to the list and back, both badges, a long reason, the empty state, the error and retry. Done on 2026-11-26 after the rebase, in light and dark modes; the empty state, the error and retry are not reachable by hand with fixed samples and are covered by tests
- [x] 5.3 Write `docs/changes/churn-risk.md` with the real validation output and the ADR evaluation; update `docs/changes/README.md`
- [x] 5.4 Open the pull request against `develop` with the phone screenshot for Kaio's review, after checking that the diff contains only S1-08 work
- [ ] 5.5 Ask for explicit confirmation immediately before archiving the change

## 6. Pull request review fixes (PR #4)

Slice F covers the three points of Kaio's review: control contrast, the badge icon and the Red evidence. The task owner chose the `Button` fix with a `brand.pressed` token and different icon shapes per band (design D6, D10).

- [x] 6.1 SDD — Update the specification (badge icon, control label contrast), design D6 and D10, and this list; validate with `pnpm spec:validate`
- [x] 6.2 Red — Developer writes failing tests: every `Button` variant's label meets 4.5:1 against its surface at rest and while pressed, resolved from its token classes; the badge shows a triangle for high and a circle for medium, stroked with the band's token color and hidden from screen readers; the no-literal-colors scan stays green. Keep the command and its real output
- [x] 6.3 Green — Add `brand.pressed`; move the `Button` variants to `brand.dark`; draw the band icons with `react-native-svg` in the badge
- [x] 6.4 Refactor — Draw both badge icons from one table and report contrast failures through one shared helper, with every test green before and after
- [x] 6.5 Reproduce the Red runs of slices A to D on the commits before their implementations, and record command, commit and output in `docs/changes/churn-risk.md`, marked as later reproductions
- [x] 6.6 SDD — A second review of the task against the code found two more gaps: the retry's spoken name does not contain its visible label (WCAG 2.5.3), and the counts and dates do not use tabular figures (brand rule, as in the overview). Update the specification and design D9
- [x] 6.7 Red — Developer writes failing tests: the retry button is named "Tentar novamente" with its hint, every control's spoken name contains its visible label, the shared `Button` forwards `accessibilityHint`, and the counts and dates use tabular figures
- [x] 6.8 Green — Add the optional `accessibilityHint` to the shared `Button`; rename the retry and give it the hint; apply tabular figures to the counts and dates
- [x] 6.9 Refactor — Keep every test green before and after
- [ ] 6.10 Run `pnpm format:check`, `pnpm verify`, `pnpm test:coverage` and `pnpm build`; review the badge and buttons with `citi-distrilux-design` in light and dark color schemes on Android and the web, and replace the screenshots in the pull request. Still open: on 2026-11-29 the gates ran and the web was reviewed (see 7.5 and 7.6; the retry button is only covered by tests); the Android review and the new screenshots are missing

## 7. Final review fixes

The last review of PR #4 found that a reading the list cannot show leaves it loading or breaks the screen, and that the seller's name has no visible label.

- [x] 7.1 SDD — Specify the seller label and the unreadable reading, record in design D4 what the sprint 3 adapter must validate and in D5 the check of the hook, and validate with `pnpm spec:validate`
- [x] 7.2 Red — Developer writes failing tests: a reading without records or with a listed date that is not a calendar date is an error, also on the screen; a bad date in an unlisted record is not; every row labels its seller. Keep the command and its real output
- [x] 7.3 Green — Validate the listed dates in the hook, catch what the success path throws, and write "Carteira de" before the seller's name
- [x] 7.4 Refactor — Keep every test green before and after
- [x] 7.5 Review the row with `citi-distrilux-design` in light and dark color schemes. Done on the web only (360 and 390 px): the label is plain text in the existing token classes; Android is part of 6.10
- [x] 7.6 Run `pnpm format:check`, `pnpm verify`, `pnpm test:coverage` and `pnpm build`; update the change summary
