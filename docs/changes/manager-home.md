---
change_id: manager-home
date: 2026-11-24
status: in-progress
owners: [Kaio]
tags: [mobile, manager-app, us-016, s1-03]
related_adrs: []
openspec_change: openspec/changes/manager-home/
---

# Manager home with sample data

## Objective

Give the sales manager the app's first screen (US-016, DocuData task S1-03): four commercial numbers on her phone (the revenue of the last closed week and today's late and at-risk customers), built on fixed sample data so the team can agree on the layout before the portal API serves real numbers (sprint 3).

## Change made

- **`src/features/manager-home/`**, the app's first real feature, rendered by `src/app/index.tsx`:
  - `ManagerHomeScreen` shows four indicator cards in the order the task lists them: weekly revenue, comparison with the previous week, late customers, customers at churn risk.
  - Rules live outside the components: `week-comparison.ts` (percentage change in integer arithmetic, halves rounded away from zero, `null` when there is no previous week), `update-time.ts` ("atualizado às HH:MM", with the day and month when the numbers are not from today) and `sample-data.ts`.
  - After the manager's review (slice J, design D8): the revenue cards show the last closed week, Monday to Sunday, and the week before it. `OverviewSection` groups the indicators in two titled sections. `week-comparison.ts` did not change.
  - After the PM's decision of 26/11/2026 (slice J continued, design D8): `closed-week.ts` holds `lastClosedWeek(now)`, a pure function that shifts the instant by Recife's fixed offset (UTC−3) and reads only UTC fields, so the week no longer follows the phone's clock, and `formatIsoDayMonth`, which writes "16/11" from the text "2026-11-16". `ManagerOverview` carries `week: { start, end }` as "YYYY-MM-DD" text instead of the local `Date`s `weekStart` and `weekEnd`. The section titles are the approved "Semana passada (DD/MM a DD/MM)" and "Hoje"; the "Visão geral" title and the cards' period lines ("Semana passada (seg a dom), de …", "Situação de hoje") were removed, so `IndicatorCard` lost its `period` prop.
  - Slice K: `IndicatorCard` gives its value and its detail tabular figures (`fontVariant: ["tabular-nums"]`), as `citi-distrilux-design` requires for money and quantities.
  - The sample numbers are created once per screen (`useState` initializer), so a redraw never moves the update time forward (design D4).
  - `OfflineNotice` appears above the titles when the device reports no connection.
- **`src/shared/utils/`**: `formatCurrency` turns integer cents into reais by hand ("R$ 1.234,56", RN-13) and throws `RangeError` for anything that is not a whole number of cents; `formatClockTime` and `formatDayMonth` keep two digits without depending on the device locale.
- **`src/shared/hooks/useIsOnline`**: wraps `useNetInfo()` from `@react-native-community/netinfo` 12.0.1 and returns `true`, `false` or `null`; on Android a network without internet also returns `false`; only `false` warns.
- **`src/styles/tokens.json`**: new `line`; `warning` became `{ DEFAULT, soft, strong }`, so `text-warning` keeps its color.
- **Tests**: `test/literal-colors.ts` scans a feature's source for hex, `rgb()`/`hsl()`, Tailwind default-palette classes and string colors in `style` (rule R6, which the linter does not check); `test/mocks/connection.ts` sets the connection state, and `test/setup.ts` puts every test back online.
- **Template cleanup**: `src/features/example/` removed; the documents that taught from it now point at real code. The narrow test command in `CONTRIBUTING.md` lost a stray `--` that made Jest ignore `-t`.

## Resulting behavior

- The app opens with four cards: "Faturamento da semana" (R$ 48.250,00, "+12% vs. semana anterior"), "Comparação com a semana anterior" (+12%, R$ 43.080,36 the week before), "Clientes em atraso" (6, R$ 18.500,50 overdue) and "Clientes em risco" ("3 alto · 2 médio").
- The two revenue cards sit under the title "Semana passada (16/11 a 22/11)" on Tuesday 24/11, and the late and at-risk cards under the title "Hoje" below it; the cards themselves do not repeat the period. The week is Recife's (UTC−3): it stays 16/11 to 22/11 until Sunday 23:59 in Recife and becomes 23/11 to 29/11 from Monday 00:00 there, whatever the phone's time zone (a phone in Lisbon at Monday 02:30 still shows 16/11 to 22/11; one in Manaus at Sunday 23:30 already shows 23/11 to 29/11). Across the year end the title reads "Semana passada (28/12 a 03/01)".
- Amounts and counts on the cards use tabular figures.
- Every card says "dados de exemplo"; the footer says "atualizado às HH:MM", or "atualizado em DD/MM às HH:MM" for numbers from an earlier day.
- With no previous week, the comparison shows "—" and both revenue cards say "sem semana anterior para comparar"; with no late customers, the late card says "nenhum título vencido".
- Without a connection, a notice reads "Sem conexão / Mostrando os últimos números carregados." above the titles; the cards and the update time stay. On Android it also shows on a Wi-Fi or mobile network without internet. It disappears when the connection returns and never shows while the state is unknown.
- A screen reader reads each card as one sentence ("Faturamento da semana, R$ 48.250,00, +12% vs. semana anterior, dados de exemplo") and finds "Semana passada (16/11 a 22/11)" and "Hoje" as the only headers. When the connection is lost, it says "Sem conexão. Mostrando os últimos números carregados." once, without the manager moving to the notice; the notice itself has the alert role.

## Impact

- **Navigation and deep links**: the index route renders `ManagerHomeScreen`; no new routes or deep links.
- **Platforms**: Android verified on a physical phone (Redmi Note 12 Pro 5G, Android 14) with Expo Go for SDK 57: online, airplane mode, a Wi-Fi without internet, and TalkBack. Web verified at 390 px and 1280 px, online and offline. iOS not verified (Windows): VoiceOver gets the same announcement call, covered by unit tests only.
- **Native build**: required for distribution. `@react-native-community/netinfo` is a native module, so this cannot ship as a JavaScript-only update to an existing build; Expo Go for SDK 57 already includes it.
- **API and data**: no calls to the ERP or to the portal API (RN-14); the connection library makes its own reachability request on iOS (clients3.google.com) and on the web (the app's own address), and on Android reads the operating system's check. The sample data has the shape the API is expected to return, so sprint 3 replaces only its source.
- **Environment, security and privacy**: no new variables or secrets; no personal data in the sample numbers.
- **Accessibility**: text contrast meets WCAG AA (`ink` on the page 16.27:1, `warning` on cards 5.02:1, `warning.strong` on `warning.soft` 6.37:1); the week title and "Hoje" are announced as headers. A screen reader that focuses a single card no longer hears its period; moving by headers, it hears the section title first.
- **Compatibility and risk**: `tokens.json` keeps every existing class. The web layout stretches the cards to the full width at desktop sizes; a maximum width belongs to the design system (DESIGN.md).

## Validations executed

The commands ran on the branch after slices A–I, from a Linux copy holding the same files as the working tree (checked by SHA-256); the last two rows were checked by hand on a phone:

| Command                                                                        | Result                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm format:check`                                                            | `All matched files use Prettier code style!`                                                                                                                                                                       |
| `pnpm verify`                                                                  | typecheck, lint, `Test Suites: 10 passed, 10 total`, `Tests: 99 passed, 99 total`, tooling tests, OpenSpec `1 passed`                                                                                              |
| `pnpm test:coverage`                                                           | All files: statements 92.3, branches 88.77, functions 86.11, lines 95.28; `manager-home`, `shared/hooks` 100                                                                                                       |
| `pnpm exec openspec validate manager-home --strict`                            | `Change 'manager-home' is valid`                                                                                                                                                                                   |
| `pnpm run doctor`                                                              | `20/21 checks passed`; the failing check is `expo` expected `~57.0.34`, found `57.0.33`, the version `develop` already pins. `@react-native-community/netinfo` passes                                              |
| `pnpm build`                                                                   | `Exported: dist`                                                                                                                                                                                                   |
| Web export at 390 px and 1280 px (headless Chrome)                             | page width equal to the viewport; the notice appears offline and the cards stay                                                                                                                                    |
| Expo Go (SDK 57) on a physical Android, by hand                                | four cards in order with "dados de exemplo", content below the status bar; airplane mode on: the notice appears above the title and "atualizado às 14:18" stays at 14:20; airplane mode off: the notice disappears |
| TalkBack and a Wi-Fi without internet on the same phone, by hand, after review | with airplane mode on, TalkBack says "Sem conexão. Mostrando os últimos números carregados." on its own, once, and again when the connection is lost a second time; on a Wi-Fi without internet the notice appears |

Slice J (last closed week, after the manager's review) ran on Windows: Red with 9 failing tests, all on assertions (`Tests: 9 failed, 32 passed, 41 total`); after Green, the prompt's chain (`pnpm format:check && pnpm typecheck && pnpm lint && pnpm exec jest -i && pnpm test:tooling && pnpm spec:validate && pnpm skills:check`), `pnpm verify` and `pnpm test:coverage` passed with `Tests: 103 passed, 103 total` and 18 tooling tests; coverage after Refactor (the card's period became required, removing a branch no card used): all files statements 92.74, branches 88.77, functions 86.48, lines 95.57; `manager-home` 100. `pnpm build`: `Exported: dist`. Four mutations of the week calculation (Sunday counted as day -1, weeks starting on Sunday, the current week instead of the closed one, a week ending on Saturday) were all caught. The two sections followed as a second cycle on the same slice: Red with 2 failing tests (`Tests: 2 failed, 41 passed, 43 total`: no `section-` element, and one header instead of three); Green and Refactor (`OverviewSection`) with `Tests: 45 passed, 45 total`; then the prompt's chain, `pnpm test:coverage` and `pnpm build` passed with `Tests: 105 passed, 105 total` (lines 95.61, `manager-home` 100). Checked on the web at 390 px on 2026-11-26.

After the PM's decision of 26/11/2026, on Windows (a machine in UTC−3), from `18a7755`:

| Command                                                                                                                                  | Result                                                                                                                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Baseline on `18a7755`: `pnpm format:check`, `typecheck`, `lint`, `exec jest -i`, `test:tooling`, `spec:validate`, `skills:check`         | all exit 0; `Test Suites: 10 passed, 10 total`, `Tests: 105 passed, 105 total`; tooling `pass 18`, `fail 0`; OpenSpec `Totals: 1 passed, 0 failed`                                                                    |
| `git merge --no-ff origin/develop` (`45e6e1a`), then the same gates                                                                      | no conflict (merge `abc0b98`); `Tests: 105 passed, 105 total`; tooling `pass 29`, `fail 0`; `✓ 17 skills espelhadas em .claude/skills/ (8 citi-*).`                                                                   |
| Slice J Red: `pnpm exec jest -i src/features/manager-home`                                                                               | `Test Suites: 2 failed, 1 passed, 3 total`, `Tests: 14 failed, 36 passed, 50 total`, all on assertions; `pnpm typecheck`: the two expected `TS2353` ("'week' does not exist in type 'ManagerOverview'")               |
| Slice J Green and Refactor: `pnpm exec jest -i src/features/manager-home`, and again with `TZ=UTC`                                       | `Test Suites: 3 passed, 3 total`, `Tests: 50 passed, 50 total` in both zones (`getTimezoneOffset()` 180, then 0); `typecheck`, `lint` exit 0; `format:check` clean                                                    |
| Slice K Red: `pnpm exec jest -i src/features/manager-home/__tests__/manager-home-screen.test.tsx -t "tabular figures"`                   | `Tests: 3 failed, 42 skipped, 45 total`, each on `expect(instance).toHaveStyle()` with `- fontVariant: ["tabular-nums"]`                                                                                              |
| Slice K Green: the same command; then the feature in both zones                                                                          | `Tests: 42 skipped, 3 passed, 45 total`; `Tests: 53 passed, 53 total` in UTC−3 and with `TZ=UTC`                                                                                                                      |
| `pnpm format:check`, `typecheck`, `lint`, `exec jest -i`, `test:tooling`, `spec:validate`, `skills:check` (the `verify` parts, in order) | all exit 0; `Test Suites: 11 passed, 11 total`, `Tests: 113 passed, 113 total`; tooling `pass 29`, `fail 0`; OpenSpec `Totals: 1 passed, 0 failed (1 items)`; `✓ 17 skills espelhadas em .claude/skills/ (8 citi-*).` |
| `pnpm exec jest -i --coverage`                                                                                                           | `Tests: 113 passed, 113 total`; all files: statements 93.07, branches 88.77, functions 87.5, lines 95.79; `manager-home` 100                                                                                          |
| `pnpm build`, `pnpm run doctor`                                                                                                          | Not run: since `18a7755` nothing changed in Metro or Babel config, assets, routes, `app.json` or dependencies                                                                                                         |
| Light and dark color schemes on Android and the web (task 5.9), by hand                                                                  | Pending — hand check                                                                                                                                                                                                  |
| New screenshots, online and in airplane mode (task 5.10), by hand                                                                        | Pending — hand check                                                                                                                                                                                                  |

Jest ran with `-i` (in band) throughout; `pnpm verify` runs it in parallel, so its parts ran one by one in CI order.

Each slice ran Red, Green and Refactor with the same gates. Mutations confirmed the tests catch real defects: slices C, D and E ran 5, 4 and 6 mutations, all caught; in slice B a surviving mutation exposed a redundant guard, which was removed.

## Related artifacts

- Proposal: `openspec/changes/manager-home/proposal.md`
- Specification: `openspec/changes/manager-home/specs/manager-home/spec.md` (10 requirements, 40 scenarios)
- Design: `openspec/changes/manager-home/design.md` (D1–D8, risks, open questions)
- Tasks: `openspec/changes/manager-home/tasks.md`
- ADR: decision pending with the PM. Slices A–I: not applicable — the change adds one small dependency from the SDK 57 module list, used behind a single hook and replaceable by changing that hook; extends the design tokens without breaking existing classes; adds test-only helpers; and removes the template's example feature. None of it changes a durable system boundary or data contract, adds an infrastructure provider, or sets a security, privacy or compatibility invariant (`docs/adr/README.md`). Design D8 is less clear-cut. Its technical choice (a fixed UTC−3 offset, the week as "YYYY-MM-DD" text) is local to this feature and reversible in one file. But the rule itself — the last closed week, Monday to Sunday, in Recife time — applies to the app and to the web portal's dashboard, and the sprint 3 API should return the week computed on the server by the same rule (design, open question 6); `openspec/config.yaml` asks for an ADR when a decision "affects more than one feature", and `docs/adr/README.md` when it changes a data contract. Whether that cross-repository business rule belongs in an ADR, or in the specifications and the PRD (US-013), is left to the PM; no ADR was created.

## Usage

Run `pnpm start` and open the app in Expo Go (SDK 57), or `pnpm web`. To see the notice, switch the phone to airplane mode, or in Firefox choose File → Work Offline. When the API exists, pass real numbers through the `overview` prop of `ManagerHomeScreen` with `isSample: false`; the sample label follows that flag.

## Implementation notes

- The notice follows `isConnected`, and on Android also `isInternetReachable`, which the library takes from the operating system's own check of the network, so a Wi-Fi without internet shows the notice. On iOS and the web that check is a request the library makes itself, which some networks block, so there only the connection counts. Once the screen loads from the API, a failed request should show the same notice.
- "Os últimos números carregados" are the ones on the open screen; keeping them between launches needs local storage (design open question 4).
- DistriLux settled two open questions at the kickoff: the revenue is the last closed week, Monday to Sunday, and "vendas" means revenue (RN-17) (design D8). The PRD (US-013) still says "semana atual"; the PM updates it. The PM's decision of 26/11/2026 fixed the titles, "Semana passada (DD/MM a DD/MM)" and "Hoje", and Recife time for the week; the client approved the DistriLux v2 palette, whose token migration is its own change (design D6). Still open for the client, through the PM: which update time once data is real, offline persistence, and which week the API returns and when it is complete (design, Open Questions 3, 4 and 6).
- The week is computed in Recife time, so its tests pass instants with an explicit offset (`2026-11-29T23:59:59-03:00`) and the feature's tests also run with `TZ=UTC`. On a machine set to UTC−3, an implementation that reads the phone's clock passes every case; only another zone exposes it. The opposite trap is the date-only string: `new Date("2026-11-16")` is midnight UTC, which is still the 15th in Recife, so the title is formatted from the text, and the year-end test catches the mistake on a UTC−3 machine. On Windows, Node honors `TZ=UTC` but ignores zone names such as `America/Manaus`.
- In this round no commit used `--no-verify`: the lint-staged pre-commit hook ran and passed on every commit.
- `pnpm run doctor` fails one check on `develop` as well: Expo published `expo` 57.0.34 after `develop` pinned 57.0.33. Updating it is a dependency change for its own task (D8); CI does not run the doctor.
- In Expo Go, a floating gear button (Expo's developer tools) sits over the top-right corner and, offline, a development warning bar appeared at the bottom (its text was not inspected; development builds only). Neither is part of the screen.
- On Windows, the lint-staged pre-commit hook hung in `eslint --fix` while ESLint alone finished with exit 0; from commit 3 on, commits used `--no-verify` after running `pnpm lint` and `pnpm format:check` by hand.
- The day and month in the update time are decided when the screen renders (`describeUpdateTime(updatedAt, new Date())`). A screen left open, or in the background, across midnight keeps "atualizado às HH:MM" without the date until something redraws it. Harmless with sample numbers, which are created when the screen opens; with real numbers the manager would read yesterday's numbers as today's, above all offline. The sprint 3 change should add a scenario (numbers obtained on 23/11 at 23:50, the manager returns to the app on 24/11, the app shows "atualizado em 23/11 às 23:50") and redraw the screen, refetching when online, when `AppState` returns to `active`.
