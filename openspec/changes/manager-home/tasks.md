Each group is one phase of the CITi flow. Work moves in slices (one commit each): A money formatting, B four indicators, C sample data and update time, D literal-color check, E no-connection notice, F example removal, G change summary; after review, H network without internet on Android, I screen-reader announcement; after the manager's review, J last closed week; after the PM's decision of 26/11/2026, J continues with the week in Recife time and the approved titles, and K tabular figures.

## 1. SDD

- [x] 1.1 Write the proposal, specification and design, tracing the task checklist and US-016
- [x] 1.2 Validate with `pnpm spec:validate`
- [x] 1.3 J — Update the specification and the design for the last closed week, Monday to Sunday, and today's situation on the customer indicators (D8)
- [x] 1.4 J — Group the indicators in two sections, "Semana passada" and "Hoje", in the specification and the design (D8)
- [x] 1.5 J, K — Fold the PM's decision (26/11/2026) and the develop rules into the proposal, specification and design: the week in Recife time, the approved titles "Semana passada (DD/MM a DD/MM)" and "Hoje", tabular figures (D6, D8, open questions 5 and 6)

## 2. Red

- [x] 2.1 A — Developer writes failing tests for `formatCurrency`: thousands, millions, zero, small amounts, negatives, invalid input
- [x] 2.2 B — Developer writes failing tests for the four indicators, their order, the system bars, percentage rounding, and zero states
- [x] 2.3 C — Developer writes failing tests for "dados de exemplo", the update time (today, earlier day, two digits), its stability, and the screen-reader labels and header
- [x] 2.4 D — Developer writes the failing check that the feature has no literal colors
- [x] 2.5 E — Install netinfo with `pnpm exec expo install @react-native-community/netinfo` (the tests mock it); developer writes failing tests for `useIsOnline` (online, offline, unknown) and for the no-connection notice
- [x] 2.6 H — Developer writes failing tests for an Android network without internet (warn) and for the same state on iOS and the web (no warning)
- [x] 2.7 I — Developer writes failing tests for the announcement: said once when the connection is lost, not while online or unknown, not again on redraw
- [x] 2.8 J — Developer writes failing tests for the last closed week (Sunday, Monday from midnight, turn of the year), the week named on both revenue indicators, "Situação de hoje" on the customer indicators, and a title that names no week
- [x] 2.9 J — Developer writes failing tests for the two sections: which cards each holds, their order, and their titles as headers
- [x] 2.10 J — Developer writes failing tests for `lastClosedWeek` (Sunday night, Monday midnight, phone ahead of and behind Recife, year end) and for the approved titles as the only headers, with no period line inside the cards
- [x] 2.11 K — Developer writes failing tests for tabular figures on amounts and counts

## 3. Green

- [x] 3.1 A — Implement `src/shared/utils/currency.ts`
- [x] 3.2 B — Add the `line` token; implement `types.ts`, `sample-data.ts`, the comparison rules, the card, the screen, `index.ts`; point `src/app/index.tsx` at the screen
- [x] 3.3 C — Implement `src/shared/utils/time.ts`, the sample notice and the update time
- [x] 3.4 D — Make the check pass without weakening it
- [x] 3.5 E — Add the `warning.soft` and `warning.strong` tokens; implement the hook and the notice
- [x] 3.6 H — Read `isInternetReachable` on Android in `useIsOnline`
- [x] 3.7 I — Announce the notice when the connection is lost; remove the live region
- [x] 3.8 J — Add `weekStart` and `weekEnd` to `ManagerOverview`, derive them from today in `sample-data.ts`, and show the week and today's situation on the indicators
- [x] 3.9 J — Wrap the week's and today's indicators in two titled sections
- [x] 3.10 J — Replace `weekStart` and `weekEnd` with `week` in `ManagerOverview`; implement `lastClosedWeek` in Recife time and the day-month formatting from text; show the approved titles; remove "Visão geral" and the cards' period lines
- [x] 3.11 K — Use tabular figures in the indicator values and details
- [x] 3.12 L — Show no percentage when the previous week has 0 cents or less (review of 2026-11-26)

## 4. Refactor

- [x] 4.1 Refactor each slice with its tests green before and after (J: the card's period line became required; the two sections share `OverviewSection`)
- [x] 4.2 F — Delete `src/features/example/` and update every document that points at it
- [x] 4.3 J, K — Refactor with the tests green before and after, in both time zones

## 5. Consolidation

- [x] 5.1 Run `pnpm format:check`, `pnpm verify` and `pnpm test:coverage` on each slice; `pnpm build` on slices E and F; `pnpm run doctor` on the final branch (one failure inherited from `develop`, recorded in the change summary)
- [x] 5.2 Check on Expo Go (Android): the four indicators; airplane mode on and off
- [x] 5.3 Check on the web at 390 px and at a desktop width, online and offline
- [x] 5.4 G — Write `docs/changes/manager-home.md` with the real validation output and the ADR evaluation; update `docs/changes/README.md`
- [x] 5.5 Open the pull request with the phone screenshot for Alam's review
- [x] 5.6 Check on the Android phone: TalkBack says the notice on its own; a Wi-Fi without internet shows it
- [x] 5.7 Bring `develop` (45e6e1a) into the branch with a merge and rerun the gates
- [x] 5.8 Run the feature's tests again with `TZ=UTC`
- [x] 5.9 Review the interface with `citi-distrilux-design` in light and dark color schemes, on Android and web
- [x] 5.10 Replace both screenshots in the pull request with the new titles, online and in airplane mode
- [x] 5.11 Rerun `format:check`, the verify gates and coverage; update `docs/changes/manager-home.md` and the pull request
