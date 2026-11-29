## Context

See `proposal.md` for the motivation and scope. Sources read for this design: the PRD "DistriLux Portal de Pedidos" (US-016, US-026, US-027, RN-08, RN-18, RN-20, the "Risco de churn" data entity and the glossary), the "DistriLux · Contexto do cliente" document, the DocuData task S1-08, `AGENTS.md`, `openspec/config.yaml`, `CONTRIBUTING.md`, the active `manager-home` change and its code, `docs/architecture/` and `docs/conventions/testing.md`, and the prototype's "Clientes em risco" screen and its sample `RISCO` data (band, reason, last purchase).

The PRD and the client context live outside this repository, in the team's project folder. What they fix for this change:

- **RN-20:** every churn risk shown has a band (alto, médio, baixo), a reason in plain language and the calculation date; the risk is recalculated at least once a week. This is the record of D2.
- **US-026:** every active customer receives a band and a main reason such as "comprou 60% menos nos últimos 3 meses", the first sample row.
- **US-016 AC 2:** the list shows customer, seller, band and main reason. **US-027** (the web panel) lists high and medium "ordered from the highest risk to the lowest".
- **RN-08:** the manager sees every portfolio, so the list never filters by seller.
- **Data entity "Risco de churn":** customer, calculation date, probability, band, main reason, model version, contact recorded. The app list shows only part of it (D4).
- **Client context:** five sellers, whose first names the samples use (Patrícia, Juliana, Carla, Rodrigo, Marcos); the segments are construtora, revenda, instaladora and indústria.
- **Prototype (app):** active customers only, high before medium, the seller by first name, a red or amber badge, the calculation date once below the list.

The app has `manager-home` as its only feature. Its "Clientes em risco" indicator shows fixed counts (3 high, 2 medium) and does nothing when touched. Rules R1–R7 (`docs/architecture/overview.md`) shape every decision below. The records are sample data until the churn model exists (sprint 3), so the design keeps one place where that source changes.

## Goals / Non-Goals

**Goals:**

- One feature module, `churn-risk`, that owns the list and can be read file by file.
- A source boundary narrow enough that the sprint 3 portal adapter replaces only one module.
- A calculation date that never claims to be fresher than it is, and never moves with the time zone or with the moment the screen opens.
- Every state of the read (loading, success, empty, error, retry) testable without a network, a timer or a delay.

**Non-Goals:**

- A service that calls `httpClient`: there is no endpoint to call yet, so the adapter arrives with the API in sprint 3 (R5 keeps `fetch` in `src/services/http/`).
- Search, sorting controls, pull-to-refresh, customer detail and the prototype's "Registrar contato" action.
- A shared component for the band badge: only this feature uses it, so it stays here until a second feature needs it (R2 moves it up then).

## Decisions

### D1 — Module layout

`src/features/churn-risk/`: `index.ts` exports only the screen (R3); `types.ts` holds the record and the source contract; `sample-data.ts` holds the fixed records; `source.ts` holds the local source behind the source contract; `select-at-risk.ts` holds the eligibility, order and counting rules; `hooks/use-churn-risk.ts` holds loading, success, error and retry; `components/` only renders (the screen, the band badge and a row); `__tests__/` covers the feature (R7). `src/app/churn-risk.tsx` imports the screen through `@/features/churn-risk` and renders it (R1).

_Alternative:_ the AGENTS.md layout lists only `components/`, `types.ts`, `sample-data.ts`, `__tests__/` and `index.ts`. The extra files (`source.ts`, `select-at-risk.ts`, `hooks/`) come from the task's own rules: an isolated source, a feature hook, and rules that live outside the components.

### D2 — The record, and how the calculation date is represented and shown

```ts
type RiskBand = "high" | "medium" | "low";

type ChurnRiskRecord = {
  customer: { id: string; name: string; isActive: boolean };
  seller: { id: string; name: string };
  band: RiskBand;
  reason: string; // plain language, written for the manager
  calculatedOn: string; // calendar date, "YYYY-MM-DD"
};
```

Identifiers are strings and stable: the same sample customer always has the same id, so rows keep their React keys and the dedup rule has something to compare (`sample-customer-001`, `sample-seller-001`). They are fictional and clearly marked.

**Sample records.** Customer names follow the client's segments and carry the word "Exemplo" ("Construtora Exemplo", "Revenda Exemplo", "Instaladora Exemplo", …). `seller.name` is the name the row shows; the samples use the sellers' first names from the client context (Patrícia, Juliana, Carla, Rodrigo, Marcos), as the app prototype does. Reasons are plain-language sentences in the style of US-026. All records share one calculation date, and one extra low-band record shows that the domain has the low band while the list leaves it out.

**Representation of the calculation date: a `"YYYY-MM-DD"` string, not a `Date`.** The risk is calculated for a day. A `Date` is an instant: `new Date("2026-11-23")` is parsed as UTC midnight and shows as 22/11 in Brasília, and the other way round for time zones ahead of UTC. A string with no time of day has no time zone to get wrong, serializes unchanged to and from the API in sprint 3, and sorts correctly as text (the dedup rule compares two dates with plain string comparison).

**Display:** `calculado em DD/MM/AAAA` (for example "calculado em 23/11/2026"), built by hand from the string's three parts, like `formatCurrency`, so Android, the web and Jest print the same text. `formatCalendarDate` lives in `src/shared/utils/time.ts` next to `formatClockTime` and `formatDayMonth` (R4), validates the string and throws `RangeError` for anything that is not a real calendar date (`"2026-02-30"`, `"23/11/2026"`), as `formatCurrency` does for fractions of a cent: a malformed date is a bug upstream and must not be shown as another day. The year is shown, unlike the overview's "atualizado em 23/11", because a calculation can be weeks old around New Year, and the manager must not read 23/11 as the current year.

**The calculation date is not the time the screen opens.** The overview's `updatedAt` is a `Date` read when the screen first appears ("atualizado às 14:32"): it says when the app read the numbers. `calculatedOn` says when the model computed the risk. They answer different questions and can differ by up to a week once the model recalculates weekly. The list never reads the clock and never shows "atualizado às". The sample records carry a fixed date, so the screen stays deterministic in tests and demos.

_Alternatives:_ (a) `Date` or an ISO date-time: rejected for the time-zone shift above and because RN-20 asks for a date, not a moment. (b) `Intl.DateTimeFormat("pt-BR")`: rejected for the same reason as `Intl.NumberFormat` in `manager-home` D2 — output varies by engine and ICU data. (c) "calculado em 23/11" without a year: rejected as above; if the PM prefers the shorter form, only the formatter and its test change.

### D3 — Eligibility, order and counting are one pure function

`selectAtRisk(records)` returns the records to list and the counts: it first keeps one record per customer id (the most recent `calculatedOn`, the first one when they tie), placed where that customer first appears in the source; then it drops low-band and inactive customers, judged on that kept record only; and it orders high before medium, preserving the source order inside a band (a stable partition, not a sort by name, date or any other field). The counts `{ high, medium }` come from the same result, so the header can never disagree with the rows. The sample order is the array order in `sample-data.ts`, which makes the first row "Construtora Exemplo" always.

Deduplication runs before eligibility on purpose: the most recent record is the customer's current risk. Filtering first would let an older high record of a customer now at low risk, or no longer active, reappear in the list, which would show stale information as current.

_Alternative:_ `Array.prototype.sort` with a comparator. Rejected: a comparator returning 0 depends on the engine's sort stability for the "keeps the supplied order" rule; a two-pass filter has no such dependency and reads as the rule it implements. Sorting controls remain out of scope.

### D4 — The source boundary

```ts
type ChurnRiskReading = { records: ChurnRiskRecord[]; isSample: boolean };
type ChurnRiskSource = () => Promise<ChurnRiskReading>;
```

`source.ts` exports `sampleChurnRiskSource`, which resolves with the fixed records and `isSample: true`. It is local, so it works offline. In sprint 3 a portal adapter that calls `httpClient` implements the same type and is passed where the sample is passed today; no hook, screen or component changes. A function returning a promise, not a plain array: the hook must be able to express loading and failure, and a synchronous source would make those states untestable and the future adapter a rewrite. `isSample` travels with the reading, as it does in `ManagerOverview`, so real data removes the "dados de exemplo" notice without touching the screen.

The PRD's "Risco de churn" entity also carries the probability, the model version and the contact recorded. The app list shows none of them, so the sprint 3 adapter maps the API response to `ChurnRiskRecord` and drops the rest. Inside a band the list keeps the source order, which lets the API deliver the records already sorted by probability, as US-027 asks for the panel.

The tests pass their own sources: a promise the test resolves or rejects by hand. That is how loading, error and retry run "without a real network or artificial delay" — no `setTimeout`, no fake timers, and no mock of the unit under test (the hook is the unit; the source is the external boundary, faked at its boundary as AGENTS.md asks).

_Alternative:_ mock `fetch` through `@test/mocks/http` now. Rejected: nothing calls `fetch` in this change (RN-14); an invented HTTP contract would be thrown away in sprint 3. The adapter's own test will use `@test/mocks/http` then.

**What the sprint 3 adapter must validate.** The hook only checks that the answer has a list of records and that the listed dates can be printed (D5); the adapter has to validate the whole response before it reaches the feature. Reproduced on 2026-11-29: a record without `seller`, or with a `reason` that is not text, still breaks the screen while it draws; an unknown band ("HIGH") drops out silently, so the list can say "Nenhum cliente em risco agora"; and a date in another format also disturbs the choice of the most recent record, which compares text.

### D5 — The feature hook

`useChurnRisk(source = sampleChurnRiskSource)` reads again whenever the identity of `source` changes, so callers pass a stable source (a module-level function, not an inline arrow). It returns `{ status: "loading" } | { status: "error" } | { status: "success", records, counts, isSample }` plus `retry()`. It starts a read on mount, ignores a read that finishes after a newer one started (so a slow first read cannot overwrite a faster retry; a read that settles after unmount has no observable effect under React 19, so the hook adds no unmount guard — tasks 2.2), and applies `selectAtRisk` once, on success. Before publishing the success it formats the calculation date of every selected record with `formatCalendarDate`, so a date a row could not print fails the read instead of the render. An error from `selectAtRisk` or from that check becomes the "error" state, like a rejected read: the hook chains `then` and `catch`. `retry()` moves the state back to loading before the new read. The error carries no message from the source: the screen shows its own plain-language text, never a stack or a status code.

The screen holds no data-fetching logic: it calls the hook, renders the state and forwards the retry and back intents (AGENTS.md, "Architecture & Testability").

### D6 — Band colors are semantic tokens (R6)

Four tokens are added to `src/styles/tokens.json` under `risk`, so the screen never says "red" or "amber", it says what the color means. Contrast is measured with the WCAG relative-luminance formula:

| Token                | Value     | Use                      | Contrast                     |
| -------------------- | --------- | ------------------------ | ---------------------------- |
| `risk.high.soft`     | `#FEE2E2` | "Alto" badge background  | —                            |
| `risk.high.strong`   | `#991B1B` | "Alto" badge text        | 6.80:1 on `risk.high.soft`   |
| `risk.medium.soft`   | `#FEF3C7` | "Médio" badge background | —                            |
| `risk.medium.strong` | `#92400E` | "Médio" badge text       | 6.37:1 on `risk.medium.soft` |

The medium pair repeats the values of `warning.soft` and `warning.strong` on purpose: "no connection" and "medium risk" only happen to share a color today, and a later palette change (DESIGN.md is due 30/11) must be able to move one without the other. The band is never told by color alone: the badge always writes "Alto" or "Médio". The scan in `test/literal-colors.ts` is applied to the new feature, as `manager-home` does.

**Badge icon (added after the pull request review).** The `citi-distrilux-design` rule for status asks for an icon _and_ a text label. The badge draws a 14-point icon before the name: an alert triangle for high and an alert circle for medium, so the shape tells the bands apart too, for people who do not tell red from amber. The icons are drawn in the feature with `react-native-svg`, already a dependency (no new package, no native build), as two stroked outlines with an exclamation mark, in a 24-unit box. `Svg` takes no `className`, so the stroke comes from the raw token through `@/styles/tokens` (`colors.risk.<band>.strong`, the same color as the text, 6.80:1 and 6.37:1 on the badge background); that import is how `tokens.ts` says native props get token values (R6). The icon sits in a view hidden from screen readers (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`): the row is already one spoken sentence with "risco Alto", and an icon has nothing to add.

_Alternative:_ an icon library (`@expo/vector-icons`, `lucide-react-native`). Rejected: a new dependency for two glyphs, and the v2 `StatusChip` of the design skill will own the icon set for every status.

_Alternative:_ reuse `danger` (`#B91C1C`, 5.30:1 on `#FEE2E2`) and `warning`. Rejected: `danger` means a failure or block in the rest of the app, and it falls short of the 6:1 margin the other tokens keep.

### D7 — Navigation and the overview indicator

- `src/app/_layout.tsx` keeps `<Slot />`. expo-router's `Slot` already uses a stack router, so `/churn-risk` is pushed on a real back history: the Android system back and the browser's back both return to the overview (a mutation test replacing a `Stack` with the `Slot` left every navigation test green). Each screen keeps drawing its own title and safe-area insets, as the overview does today.

  _Alternative:_ a `Stack` without headers. It keeps the overview mounted under the list, so returning would show the same "atualizado às", and it brings the native transition and the iOS edge-swipe back gesture. Rejected for this change, by the task owner: it changes the template's root layout for benefits Jest cannot test and Windows cannot verify. Consequence: the overview is created again on the way back, with a new update time (the sample numbers are read again). The S1-09 route group can revisit this when it adds the manager's layout; its migration is out of scope here.

- `src/app/churn-risk.tsx` renders the screen and passes the back intent: `router.back()` when there is history and `router.replace("/")` when there is none (a deep link straight to `/churn-risk` on the web). That is navigation, which R1 allows in `src/app/`.
- The list offers a visible back control at its top, a button labeled "Voltar para a tela inicial". It forwards `onBack`; the screen never imports the router.
- The overview's indicator becomes touchable only for the risk indicator. `IndicatorCard` takes an optional `onPress` plus a hint; when present it renders a pressable with the `button` role, the same spoken label as before, and the hint "abre a lista de clientes em risco". `ManagerHomeScreen` takes an optional `onOpenRiskList` and passes it to that card alone; `src/app/index.tsx` supplies `() => router.push("/churn-risk")`. `manager-home` never imports `churn-risk` (R2) and does not know the path.

_Alternative:_ `manager-home` imports `churn-risk` to link to it. Rejected by R2. _Alternative:_ a native header with a back arrow. Rejected: its title would duplicate the in-screen title that tests can read, and the in-screen control is testable and keeps one look on Android and the web.

### D8 — The home and the list agree because a test says so

Both features hold the agreed counts (3 high, 2 medium) in their own sample data; neither imports the other (R2) and `src/shared/` must not hold a customer domain. The list derives its counts from its records; the overview keeps its fixed `riskCustomers`. A navigation test outside both features, `test/__tests__/churn-risk-navigation.test.tsx`, renders the real routes in an in-memory router, reads the indicator's counts on the overview, opens the list, compares the list's counts, and goes back. When sprint 3 serves both from the API this test becomes a contract check on one source.

_Alternative:_ a shared sample module under `src/shared/`. Rejected: it would move the churn-risk domain out of its feature just to feed one number, and the overview does not need the records.

### D9 — Copy, accessibility and layout

All copy is pt-BR, in the components (the project has no i18n layer; `manager-home` follows the same rule).

| Where               | Text                                                                                                                    |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Title (header role) | "Clientes em risco"                                                                                                     |
| Counts              | "3 alto · 2 médio"                                                                                                      |
| Sample notice       | "dados de exemplo"                                                                                                      |
| Loading             | "Carregando clientes em risco…" (also its accessibility label)                                                          |
| Empty               | "Nenhum cliente em risco agora"                                                                                         |
| Error message       | "Não foi possível carregar os clientes em risco."                                                                       |
| Retry button        | label and accessibility label "Tentar novamente"; accessibility hint "Carrega a lista de clientes em risco outra vez"   |
| Back button         | label "Voltar"; accessibility label "Voltar para a tela inicial"                                                        |
| Row, spoken         | "Construtora Exemplo, carteira de Patrícia, risco Alto, comprou 60% menos nos últimos 3 meses, calculado em 23/11/2026" |
| Row, visible        | name, "Carteira de <seller>", badge, reason, "calculado em 23/11/2026"                                                  |

The spoken row names the seller as the customer's portfolio, "carteira de Patrícia" (the PRD glossary's term), because the app cannot know a seller's gender: "vendedora" would be wrong for Rodrigo and Marcos. A row is one accessible element, not a button: records are read-only and no customer action exists (out of scope), so nothing is pressable. The retry and back controls reuse the shared `Button`, which already sets `accessibilityRole="button"`, a minimum height of 48 and disabled/busy state; the label is passed through a new optional `accessibilityLabel` prop, and the hint through a new optional `accessibilityHint` prop. A spoken name always contains the visible label (WCAG 2.5.3, Label in Name), so voice control finds the control by what it shows: "Voltar para a tela inicial" starts with "Voltar", and the retry is named "Tentar novamente", with what it reads in its hint. (The first version named it "Tentar carregar os clientes em risco novamente", which does not contain "Tentar novamente"; found in the second review of the task.) The loading state is an `ActivityIndicator` with an accessibility label; the error block has the `alert` role with a polite live region, like the overview's offline notice. The content scrolls and uses `useSafeAreaInsets` for its top and bottom padding, as the overview does.

The counts line and each row's "calculado em" date use tabular figures (`fontVariant: ["tabular-nums"]`), as the overview's `IndicatorCard` does, following the brand rule for quantities.

Long reasons wrap (no `numberOfLines`), because the reason is the main point of the row; the row grows. Long customer names wrap too. Both are checked by hand at 360 and 390 px (Android and web) and tested for presence with a 120-character reason.

### D10 — Contrast of the shared `Button` (added after the pull request review)

The list is the first screen that uses the shared `Button`, and its labels fell short of WCAG AA: "Voltar" (ghost, `brand` on `background`) 3.62:1 and "Tentar novamente" (primary, `ink.inverse` on `brand`) 3.95:1. The review asked to fix these uses without bringing the whole v2 token migration forward. The task owner chose to fix the `Button` itself, since this screen is its only caller, and to add one token for the pressed state:

| Variant     | At rest                                                  | Pressed                                  |
| ----------- | -------------------------------------------------------- | ---------------------------------------- |
| `primary`   | `ink.inverse` on `brand.dark`: 6.66:1                    | `ink.inverse` on `brand.pressed`: 9.18:1 |
| `secondary` | `brand.dark` on `surface`: 6.66:1                        | `brand.dark` on `background`: 6.11:1     |
| `ghost`     | `brand.dark` on `surface` 6.66:1, on `background` 6.11:1 | unchanged (no pressed background)        |

- New token `brand.pressed` (`#244A70`). The primary already used `brand.dark` for its pressed state; once `brand.dark` is the resting fill, the press needs a darker step, or the feedback would disappear (or lighten the fill and break AA while the finger is down, as `active:opacity-80` would at 4.31:1).
- The secondary border moves to `brand.dark` with its text; the old `brand` border was a non-text boundary at 3.95:1, which passes, but one blue per variant reads as one control.
- Disabled (`opacity-50`) is unchanged: WCAG 1.4.3 exempts inactive controls.
- `brand` (`#4684C0`) stays in the tokens: nothing in the app reads it as text any more, and the v2 migration renames it.
- A `Button` test resolves each variant's classes to their token values and checks 4.5:1, so a palette change that breaks AA fails a test, not a screen.
- v2 migration: the map in `citi-distrilux-design` `references/mobile.md` (`brand.dark → azulHover`) predates this change. With it, the `Button` maps to `bg-azul active:bg-azul-hover` as that reference already prescribes, so `brand.dark` and `brand.pressed` map to `azul` and `azulHover` when the `Button` moves. The migration change must note this; the skill's canonical source lives outside this repository.

_Alternatives:_ (a) `active:opacity-80` instead of a new token: rejected, 4.31:1 while pressed. (b) New AA variants used only by this screen: rejected by the task owner; the default variants would stay below AA for the next screen that uses them.

## Risks / Trade-offs

- [Sample records read as real customers] → every name contains "Exemplo", ids are `sample-…`, and the "dados de exemplo" notice is driven by `isSample`, so real data removes it without touching the screen.
- [The home and the list drift apart] → each holds the agreed counts; the navigation test of D8 fails when they differ.
- [The API names RN-20's fields differently] → the record is the one place to adjust, through the adapter; rows, hook and selection depend on `ChurnRiskRecord` only.
- [Hand-built date formatting drifts from the locale] → tests cover single digits, a leap day, an impossible date and a malformed string.
- [The overview is re-created when the manager returns] → with the `Slot`, returning shows a new "atualizado às"; the sample numbers are the same. Accepted by the task owner (D7); the navigation test and the manual check on Android and the web cover back navigation.
- [A failed read looks the same as an empty list] → they are different states with different texts; the error has an action, the empty state has none, and the tests assert the other state is absent in each.
- [The shared `Button` missed WCAG AA contrast] → measured while implementing (ghost 3.62:1, primary and secondary 3.95:1) and first left to a separate task; the pull request review asked to fix it here, so D10 moves the `Button` to `brand.dark` with a `brand.pressed` token (6.11:1 to 9.18:1). The `Button` now looks darker for every derived project; the v2 migration replaces these colors anyway. The other texts this feature draws meet AA: badges 6.80:1 and 6.37:1, the sample notice 4.61:1, seller and date 4.83:1, the error 6.37:1.
- [A stale read overwrites a newer one] → the hook ignores reads that are no longer the latest; a test resolves the first read after the second.

## Migration Plan

Not applicable as a data migration: nothing is stored on the device. Release: JavaScript only; no native build. Rollback: revert the pull request. Sprint 3: add a portal adapter that implements `ChurnRiskSource` with `httpClient`, pass it in place of `sampleChurnRiskSource`, delete `sample-data.ts` and the sample notice path, and turn the navigation test of D8 into a check against one source.

## Open Questions

1. **Resolved — record fields and band names.** RN-20 and US-026 confirm customer, seller, band (alto, médio, baixo), plain-language reason and calculation date. The low band is "Baixo" in the prototype; the list never shows it.
2. **Resolved — date or instant.** RN-20 and US-026 speak of the calculation date ("data do cálculo"), so the record keeps a calendar date. If the API returns a date-time, the adapter cuts it to the calendar day in Brasília.
3. **Answered — inactive customers.** US-026 scores active customers only, but a customer can stop being active between the weekly calculation and the read; the prototype filters by status too. The record keeps `isActive` and the list enforces it.
4. **Display of the date:** "calculado em DD/MM/AAAA" on every row. RN-20 asks for the date on every risk shown, and after deduplication rows may carry different dates; the prototype shows it once below the list. Confirm with the task owner when the pull request is reviewed.
5. **The prototype's extra fields** (last purchase, revenue in the last 12 months) belong to US-027, the web panel, not to US-016 or the task; add them with a later task if the manager wants them in the app.
6. **Still open in the PRD, out of scope here:** what the seller must do for a high-risk customer and how fast (Fernanda, week 3), and what the screen shows when the weekly calculation did not run (prototype note on US-026).
