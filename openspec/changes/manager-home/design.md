## Context

See `proposal.md` for the motivation and scope. Sources read for this design: the PRD (US-002, US-013, US-016, RN-13, RN-14, RN-17, RN-18, RN-20, the non-functional requirements and section 12.4), the client context document, the prototype's manager app screen, the DocuData task S1-03, the PTA onboarding, `AGENTS.md`, `docs/architecture/`, `docs/conventions/testing.md`, the kickoff with DistriLux on 25/11/2026 and the PM's decision of 26/11/2026 on the week shown.

The app has no feature yet besides the boilerplate's disposable `example`. Rules R1–R7 (`docs/architecture/overview.md`) shape every decision below. The numbers are sample data until the portal API serves them in sprint 3, so the design keeps a single place where that source changes.

## Goals / Non-Goals

**Goals:**

- One feature module, `manager-home`, that owns the overview and can be read and explained file by file.
- Formatting rules (money, time, percentage) that print the same text on Android, the web and Jest.
- An update time that never claims numbers are fresher than they are.

**Non-Goals:**

- A data-fetching layer (service, loading/error/retry hook): it arrives with the API in sprint 3 and has nothing to fetch today.
- A shared card component in `src/shared/components/`: only this feature uses one, so it stays in the feature until a second feature needs it (R2 moves it up then).

## Decisions

### D1 — Module layout

`src/features/manager-home/`: `index.ts` exports only the screen (R3); `types.ts` holds `ManagerOverview` (money in integer cents, RN-13); `sample-data.ts` holds the fixed numbers; `closed-week.ts` holds the week rule (D8); `components/` only renders; `__tests__/` covers the feature (R7). Shared code the rest of the app will reuse goes to `src/shared/` (R4): `utils/currency.ts`, `utils/time.ts`, `hooks/use-is-online.ts`. `src/app/index.tsx` only renders the screen (R1).

_Alternative:_ put the formatters inside the feature. Rejected: the panel's numbers, the at-risk list (S1-08) and every money value in the app need them, and R2 forbids a feature importing another.

### D2 — Money is formatted by hand, from integer cents

`formatCurrency` groups the reais with "." and pads two digits of cents after ",". A value that is not whole cents throws: RN-13 makes cents integers, so a fraction is a bug upstream and must not be silently rounded. In sprint 3 the service that reads the API validates the payload, so the error never reaches the screen.

_Alternative:_ `Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })`. Rejected: its output depends on each engine's `Intl` implementation. Node 22, which runs Jest, prints "R$\u00a01.234,56" with a no-break space, not the plain space RN-13 shows, so tests and screens could disagree with the business rule and with each other.

### D3 — Percentage rounding

The change is rounded on its absolute value and the sign applied afterwards; zero prints "0%". A previous week of 0 cents or less gives no percentage: there is nothing to compare against, and the integer division assumes a positive divisor (from -100 to 100 cents it would print "-199%"). The revenue (RN-17) should never be negative; the guard keeps a cancellation-heavy week from showing a wrong number if the API ever sends one.

_Alternative:_ `Math.round` on the signed value. Rejected: it rounds halves toward positive infinity, so +12.5% shows "+13%" and -12.5% shows "-12%", and -0.4% becomes "-0%".

### D4 — The update time is captured once

The sample numbers, with their time, are obtained once when the overview first appears and kept for its lifetime.

_Alternative:_ build them on every render. Rejected: anything that re-renders the overview — the connection dropping, for instance — would move "atualizado às" forward on numbers that were not refreshed, the mistake US-016's offline criterion guards against. When the time is not today, the day and month are shown (US-002 asks every screen to say when its data was last refreshed; a bare time would hide that it was yesterday).

### D5 — Connection state from `@react-native-community/netinfo`

`useIsOnline()` wraps `useNetInfo()` and returns `true`, `false` or `null` (unknown); only `false` warns. On the web the library follows the browser's online status. Version 12.0.1, the one listed for SDK 57 in `expo/bundledNativeModules.json`, added with `pnpm exec expo install` and pinned exactly (architecture decision D8 in `docs/architecture/decisions.md`). It is a native module: **a new native build is required**; Expo Go already includes it.

The hook warns (`false`) when `isConnected` is `false` or, on Android only, when `isInternetReachable` is `false`. On Android the library takes that from the operating system's own check of the network (`NET_CAPABILITY_VALIDATED`, the check behind the "connected, no internet" Wi-Fi icon), so a Wi-Fi without internet warns without extra traffic. On iOS and the web the library works reachability out with its own request to a test address, which some networks block, so there the hook keeps `isConnected`: the operating system's answer on iOS, `navigator.onLine` on the web. `null` still means unknown and never warns. Tests replace the library with its own Jest mock (`test/setup.ts`) and set the state through `setConnection` (`test/mocks/connection.ts`); every test starts online, because `jest.clearAllMocks()` keeps the value a mock returns.

_Alternative:_ `expo-network`, also in the SDK 57 module list. Not pursued: the DocuData task prescribes netinfo, installed with `pnpm exec expo install`, and both cover what this change needs.

_ADR evaluation:_ `docs/adr/README.md` asks for an ADR when a decision "introduces a significant dependency". netinfo is small, part of the SDK's native module list, used through one hook and removable by replacing that hook, so this design treats it as not significant. The final evaluation is recorded in `docs/changes/manager-home.md`.

### D6 — Design tokens (R6)

Colors come from `src/styles/tokens.json` through utility classes. The screen needs three values the boilerplate lacks:

| Token            | Value     | Use                             | Contrast                 |
| ---------------- | --------- | ------------------------------- | ------------------------ |
| `line`           | `#E5E7EB` | card border                     | decorative               |
| `warning.soft`   | `#FEF3C7` | no-connection notice background | —                        |
| `warning.strong` | `#92400E` | no-connection notice text       | 6.37:1 on `warning.soft` |

Existing pairs, measured: `ink` on `surface` 17.74:1; `ink` on `background` 16.27:1 (the update time); `warning` on `surface` 5.02:1 (the sample-data notice); `ink-muted` on `surface` 4.83:1; `ink-muted` on `background` 4.43:1, below the 4.5:1 AA minimum for normal text, so small text on the page background uses `ink`. The brand blue `#4684C0` reaches 3.95:1 on white and is not used for text. The onboarding asks for AA contrast on every screen.

The linter does not detect literal colors (R6 is enforced by review), so an automated test fails when the feature's source has a hex, `rgb()` or `hsl()` color, a Tailwind default-palette class, or a string color in a `style` prop. The palette classes count because `tailwind.config.js` adds the tokens under `theme.extend`: `text-red-500` and `bg-white` still compile, with no `#` in sight. The scan lives in `test/literal-colors.ts`, so other features can reuse it.

Tokens in use: `bg-background` (page), `bg-surface` and `border-line` (cards), `text-ink` and `text-ink-muted` (text), `text-warning` (sample notice), `bg-warning-soft` and `text-warning-strong` (no-connection notice); fonts `font-sans`, `font-medium` and `font-semibold`; radius `rounded-lg`. No shared component is used: the cards and the section titles stay in the feature (Non-Goals). Amounts and counts use tabular figures (`fontVariant: ["tabular-nums"]`), as `citi-distrilux-design` requires for money and quantities.

_Alternative:_ the DistriLux v2 palette, approved by the client after the kickoff and carried by the `citi-distrilux-design` skill (ADR-0001). Not used yet: `src/styles/tokens.json` still holds the boilerplate values, and moving to v2 is its own OpenSpec change. Until it lands, `AGENTS.md` ("Interface and visual identity") lets an open pull request keep the boilerplate color classes. That migration maps this screen's classes to the v2 roles — the page and card backgrounds to `surface` and `surface-raised`, the warning classes to `warn` and `warn-bg` — and changes the value of `line`.

### D7 — Accessibility

Each indicator is one accessible element whose label joins its visible texts, so a screen reader reads one sentence instead of four fragments. The week title and the "Hoje" title have the `header` role (D8). The no-connection notice has the `alert` role, and when the connection is lost the screen calls `AccessibilityInfo.announceForAccessibility` once with the notice's text, so TalkBack and VoiceOver say it without the manager reaching it. A polite live region alone was not enough: on a Redmi Note 12 Pro 5G with Android 14, TalkBack did not announce the notice when it appeared, so the live region was removed to avoid a second reading on devices that do announce it. On the web the announcement call does nothing and the browser announces the `alert` role.

### D8 — The revenue shows the last closed week, in Recife time

DistriLux decided at the kickoff on 25/11/2026 that a week runs from Monday to Sunday, that on Monday the report available is the one for the week that has just closed ("disponibilizado na segunda-feira é o relatório da semana passada"), and that "vendas" means revenue (RN-17). The PM's decision of 26/11/2026 applies the same rule to this app and to the web portal's dashboard; the web dashboard does not exist yet, and its own change will follow this rule. The PRD (US-013) still says "semana atual"; the PM updates it. So the two revenue indicators show the last closed week and compare it with the week before it, while the late and at-risk customers stay today's situation.

The S1-03 checklist asks for the late and at-risk customers to be separated from the week's block, so the overview has two sections, each with a header-role title: "Semana passada (DD/MM a DD/MM)" over the revenue and comparison indicators, and "Hoje" over the late and at-risk customers, the second below the first. These are the titles the PM approved on 26/11/2026, and they are the overview's only headers. An earlier version of this branch also had a "Visão geral" title and a period line inside each card ("Semana passada (seg a dom), de DD/MM a DD/MM", "Situação de hoje"); both repeated what the section titles say and were removed. A screen reader that focuses a single card no longer hears its period; moving by headers, it hears the section title first. Each section is a `View` with a test identifier, so the tests check which card sits in which section instead of only their order.

`lastClosedWeek(now)` in `closed-week.ts` is a pure function. It shifts the instant by Recife's fixed offset (UTC−3; Brazil has had no daylight saving time since 2019) and reads only UTC fields, so the week is the same whatever the phone's time zone. A week closes when its Sunday ends in Recife: until Sunday 23:59 the last closed week is the one before; from Monday 00:00 it is the week that has just ended. The week travels in `ManagerOverview.week` as calendar dates, `{ start: "YYYY-MM-DD", end: "YYYY-MM-DD" }`, so that in sprint 3 the API says which week it measured, and the title is formatted from that text: `new Date("2026-11-16")` is midnight UTC, which is still the 15th in Recife. The sample numbers compute their week from the moment they are created (D4). The fields `weeklyRevenueCents` and `previousWeeklyRevenueCents` keep their names and change meaning (last closed week, and the week before it); `week-comparison.ts` does not change. The text "vs. semana anterior" stays: under "Semana passada", "anterior" reads as the week before the one shown.

Tests pass instants with an explicit offset, such as `2026-11-29T23:59:59-03:00`, so they mean the same on a developer machine in UTC−3 and on CI in UTC. The feature's tests also run once with `TZ=UTC`: on a machine set to Recife time, an implementation that reads the phone's clock passes every case, and only another zone exposes it.

_Alternatives:_ the current week up to today, the same days of the previous week, or the last seven days — rejected by DistriLux at the kickoff. The phone's local clock, which an earlier version of this branch used (`weekStart` and `weekEnd` as local `Date`s) — rejected: near midnight it shows the wrong week (an hour late in Manaus; early in Fernando de Noronha, UTC−2, or abroad). `Intl.DateTimeFormat` with the `America/Recife` zone — rejected for the reason of D2: its output depends on the engine. Renaming the two revenue fields — left out: the meaning lives in `types.ts`, and the API that will fill them is not defined yet.

## Risks / Trade-offs

- [Sample numbers read as real] → every indicator carries "dados de exemplo", driven by a flag in the data, so real data removes it without touching the screen.
- [The percentage appears twice] → the task lists the comparison as its own indicator while its example also puts "+12% vs. semana anterior" on the revenue indicator. The comparison indicator adds the previous week's revenue, as the prototype shows next to the percentage.
- [Hand-built formatting drifts from the locale] → tests cover thousands, millions, zero, small and negative amounts, and invalid input.
- [A native dependency in the first change] → declared in the proposal and the pull request; Expo Go covers development until the first native build.
- [The announcement is checked only on Android] → TalkBack was checked by hand on a Redmi Note 12 Pro 5G with Android 14; on iOS the announcement goes through the same React Native call, covered by unit tests, but nobody can check VoiceOver from Windows.
- [The connection is up but the numbers cannot be refreshed] → the notice follows the device's connection only. Once the screen loads data from the API, a failed request should show the same notice.
- [Recife changes its UTC offset] → the offset is one constant in `closed-week.ts`; if daylight saving time returns, move to `Intl` with the `America/Recife` zone and test it on every engine.
- [A screen left open across midnight shows a bare time] → the day and month are decided at render, which is harmless while the numbers are created on opening; once they come from the API (sprint 3), the screen redraws, and refetches when online, when the app returns to the foreground.

## Migration Plan

Not applicable as data migration. Release: JavaScript and a native dependency, so the first distributed build must be a new native build. Rollback: revert the pull request; nothing is stored on the device.

## Open Questions

Questions 1, 2 and 5 were answered after the first version of this design; 1 and 2 changed the specs (D8). The others are deferrable: none changes the specs or the tasks of S1-03, and all shape sprint 3. To be taken to DistriLux by the PM.

1. **Which week does the app show on Monday morning?** Resolved by DistriLux at the kickoff: the last closed week, Monday to Sunday (D8).
2. **"Vendas" or "faturamento"?** Resolved by DistriLux at the kickoff: revenue, receivables issued (RN-17) (D8).
3. **Which time does "atualizado" mean once data is real?** US-016 asks for the time the app fetched the numbers; US-002 asks every screen for the time of the last successful ERP synchronization. They can differ by up to an hour. Showing both, or the older of the two, avoids overstating freshness.
4. **Last numbers when the app opens offline:** US-016 asks for them "se houver". Keeping them between launches needs local storage — likely another native dependency and build — so it should be planned together with the API call.
5. **Brand palette:** answered — the client approved the DistriLux v2 identity; the token migration is its own change (D6).
6. **Which week does the API return, and when is it complete?** In sprint 3 the portal API should return the week it covers (start and end dates) with the numbers, computed on the server with the rule of D8 so that the app and the web dashboard agree, plus the time of the last ERP synchronization. Receivables issued late on Sunday may reach the portal only at the next synchronization, so early on Monday the closed week's revenue may still be incomplete.
