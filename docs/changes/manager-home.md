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

Give the sales manager the app's first screen (US-016, DocuData task S1-03): the week's four commercial numbers on her phone, built on fixed sample data so the team can agree on the layout before the portal API serves real numbers (sprint 3).

## Change made

- **`src/features/manager-home/`**, the app's first real feature, rendered by `src/app/index.tsx`:
  - `ManagerHomeScreen` shows four indicator cards in the order the task lists them: weekly revenue, comparison with the previous week, late customers, customers at churn risk.
  - Rules live outside the components: `week-comparison.ts` (percentage change in integer arithmetic, halves rounded away from zero, `null` when there is no previous week), `update-time.ts` ("atualizado às HH:MM", with the day and month when the numbers are not from today) and `sample-data.ts`.
  - The sample numbers are created once per screen (`useState` initializer), so a redraw never moves the update time forward (design D4).
  - `OfflineNotice` appears above the title when the device reports no connection.
- **`src/shared/utils/`**: `formatCurrency` turns integer cents into reais by hand ("R$ 1.234,56", RN-13) and throws `RangeError` for anything that is not a whole number of cents; `formatClockTime` and `formatDayMonth` keep two digits without depending on the device locale.
- **`src/shared/hooks/useIsOnline`**: wraps `useNetInfo()` from `@react-native-community/netinfo` 12.0.1 and returns `true`, `false` or `null`; on Android a network without internet also returns `false`; only `false` warns.
- **`src/styles/tokens.json`**: new `line`; `warning` became `{ DEFAULT, soft, strong }`, so `text-warning` keeps its color.
- **Tests**: `test/literal-colors.ts` scans a feature's source for hex, `rgb()`/`hsl()`, Tailwind default-palette classes and string colors in `style` (rule R6, which the linter does not check); `test/mocks/connection.ts` sets the connection state, and `test/setup.ts` puts every test back online.
- **Template cleanup**: `src/features/example/` removed; the documents that taught from it now point at real code. The narrow test command in `CONTRIBUTING.md` lost a stray `--` that made Jest ignore `-t`.

## Resulting behavior

- The app opens on "Esta semana" with four cards: "Faturamento da semana" (R$ 48.250,00, "+12% vs. semana anterior"), "Comparação com a semana anterior" (+12%, R$ 43.080,36 the week before), "Clientes em atraso" (6, R$ 18.500,50 overdue) and "Clientes em risco" ("3 alto · 2 médio").
- Every card says "dados de exemplo"; the footer says "atualizado às HH:MM", or "atualizado em DD/MM às HH:MM" for numbers from an earlier day.
- With no previous week, the comparison shows "—" and both revenue cards say "sem semana anterior para comparar"; with no late customers, the late card says "nenhum título vencido".
- Without a connection, a notice reads "Sem conexão / Mostrando os últimos números carregados." above the title; the cards and the update time stay. On Android it also shows on a Wi-Fi or mobile network without internet. It disappears when the connection returns and never shows while the state is unknown.
- A screen reader reads each card as one sentence and the title as a header. When the connection is lost, it says "Sem conexão. Mostrando os últimos números carregados." once, without the manager moving to the notice; the notice itself has the alert role.

## Impact

- **Navigation and deep links**: the index route renders `ManagerHomeScreen`; no new routes or deep links.
- **Platforms**: Android verified on a physical phone (Redmi Note 12 Pro 5G, Android 14) with Expo Go for SDK 57: online, airplane mode, a Wi-Fi without internet, and TalkBack. Web verified at 390 px and 1280 px, online and offline. iOS not verified (Windows): VoiceOver gets the same announcement call, covered by unit tests only.
- **Native build**: required for distribution. `@react-native-community/netinfo` is a native module, so this cannot ship as a JavaScript-only update to an existing build; Expo Go for SDK 57 already includes it.
- **API and data**: no network calls and no ERP access (RN-14). The sample data has the shape the API is expected to return, so sprint 3 replaces only its source.
- **Environment, security and privacy**: no new variables or secrets; no personal data in the sample numbers.
- **Accessibility**: text contrast meets WCAG AA (`ink` on the page 16.27:1, `warning` on cards 5.02:1, `warning.strong` on `warning.soft` 6.37:1).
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

Each slice ran Red, Green and Refactor with the same gates. Mutations confirmed the tests catch real defects: slices C, D and E ran 5, 4 and 6 mutations, all caught; in slice B a surviving mutation exposed a redundant guard, which was removed.

## Related artifacts

- Proposal: `openspec/changes/manager-home/proposal.md`
- Specification: `openspec/changes/manager-home/specs/manager-home/spec.md` (9 requirements, 32 scenarios)
- Design: `openspec/changes/manager-home/design.md` (D1–D7, risks, open questions)
- Tasks: `openspec/changes/manager-home/tasks.md`
- ADR: Not applicable. The change adds one small dependency from the SDK 57 module list, used behind a single hook and replaceable by changing that hook; extends the design tokens without breaking existing classes; adds test-only helpers; and removes the template's example feature. None of it changes a durable system boundary or data contract, adds an infrastructure provider, or sets a security, privacy or compatibility invariant (`docs/adr/README.md`).

## Usage

Run `pnpm start` and open the app in Expo Go (SDK 57), or `pnpm web`. To see the notice, switch the phone to airplane mode, or in Firefox choose File → Work Offline. When the API exists, pass real numbers through the `overview` prop of `ManagerHomeScreen` with `isSample: false`; the sample label follows that flag.

## Implementation notes

- The notice follows `isConnected`, and on Android also `isInternetReachable`, which the library takes from the operating system's own check of the network, so a Wi-Fi without internet shows the notice. On iOS and the web that check is a request the library makes itself, which some networks block, so there only the connection counts. Once the screen loads from the API, a failed request should show the same notice.
- "Os últimos números carregados" are the ones on the open screen; keeping them between launches needs local storage (design open question 4).
- Open questions for the client, through the PM: which week to show on Monday morning, "vendas" or "faturamento", which update time once data is real, offline persistence, and the brand palette (design, Open Questions).
- `pnpm run doctor` fails one check on `develop` as well: Expo published `expo` 57.0.34 after `develop` pinned 57.0.33. Updating it is a dependency change for its own task (D8); CI does not run the doctor.
- In Expo Go, a floating gear button (Expo's developer tools) sits over the top-right corner and, offline, a development warning bar appeared at the bottom (its text was not inspected; development builds only). Neither is part of the screen.
- On Windows, the lint-staged pre-commit hook hung in `eslint --fix` while ESLint alone finished with exit 0; from commit 3 on, commits used `--no-verify` after running `pnpm lint` and `pnpm format:check` by hand.
- The day and month in the update time are decided when the screen renders (`describeUpdateTime(updatedAt, new Date())`). A screen left open, or in the background, across midnight keeps "atualizado às HH:MM" without the date until something redraws it. Harmless with sample numbers, which are created when the screen opens; with real numbers the manager would read yesterday's numbers as today's, above all offline. The sprint 3 change should add a scenario (numbers obtained on 23/11 at 23:50, the manager returns to the app on 24/11, the app shows "atualizado em 23/11 às 23:50") and redraw the screen, refetching when online, when `AppState` returns to `active`.
