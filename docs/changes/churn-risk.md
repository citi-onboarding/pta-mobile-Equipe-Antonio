---
change_id: churn-risk
date: 2026-11-25
status: in-progress
owners: [Bruno]
tags: [mobile, manager-app, us-016, s1-08, churn-risk]
related_adrs: []
openspec_change: openspec/changes/churn-risk/
---

# Customers at churn risk in the manager app, with sample data

## Objective

Let the sales manager see, on her phone, which active customers are at high or medium churn risk, who looks after each one and why (US-016 acceptance criterion 2, DocuData task S1-08). The churn model only exists in sprint 3, so the list runs on clearly fictional records already in the shape RN-20 gives the model's output; sprint 3 replaces only their source.

## Change made

- **`src/features/churn-risk/`**, a new feature whose public API is only `ChurnRiskScreen` (R3):
  - `types.ts` holds the risk record (customer, seller, band `high | medium | low`, plain-language reason, calculation date as a `"YYYY-MM-DD"` calendar date), the source contract `ChurnRiskSource = () => Promise<ChurnRiskReading>` and the read state. `ListedRecord` narrows the band to high or medium, so the type system keeps low risk out of the screen.
  - `select-at-risk.ts` keeps the most recent record per customer (the first one on a tie, at the customer's first position), then keeps active customers at high or medium risk, high before medium in the source order, and counts both bands from that same result.
  - `sample-data.ts` holds six fictional records (sellers by first name from the client context, customers named by segment with "Exemplo"); listed, they make 3 high and 2 medium, the counts the home screen shows. `source.ts` serves them locally with `isSample: true`.
  - `hooks/use-churn-risk.ts` reads the source and tracks loading, success, error and retry; only the most recent read may change the state, and it formats every listed date before publishing a success, so an unreadable reading is an error (design D5).
  - `components/` draws the list, a row (one accessible element, read as "Construtora Exemplo, carteira de Patrícia, risco Alto, …") and the band badge, whose alert icon (a triangle for high, a circle for medium) is drawn with `react-native-svg`, stroked with the band's token color and hidden from screen readers.
- **`src/shared/utils/time.ts`**: `formatCalendarDate` turns `"2026-11-23"` into `"23/11/2026"` by rearranging text, never through `Date`, and throws `RangeError` for anything that is not a real calendar date.
- **`src/shared/components/button.tsx`**: an optional `accessibilityLabel`, so a short visible label ("Voltar") can be announced in full ("Voltar para a tela inicial"), and an optional `accessibilityHint`; after the pull request review, every variant draws with `brand.dark` and the primary presses to `brand.pressed`, so every label meets WCAG AA (design D10).
- **`src/styles/tokens.json`**: semantic tokens `risk.high.{soft,strong}` and `risk.medium.{soft,strong}`, and `brand.pressed` (`#244A70`) for the pressed primary `Button`; existing classes are unchanged.
- **`src/features/manager-home/`**: `IndicatorCard` takes an optional `onPress` and hint and then renders a pressable with the `button` role; `ManagerHomeScreen` takes an optional `onOpenRiskList` and passes it to the risk indicator alone. The feature does not import `churn-risk` and does not know its path (R2).
- **Routes**: `src/app/churn-risk.tsx` renders the screen and supplies back navigation (`router.back()` with history, `router.replace("/")` without); `src/app/index.tsx` points the risk indicator at `/churn-risk`. The root layout keeps expo-router's `Slot`, which already keeps a back history (design D7).
- **Tests**: `test/mocks/manual-async.ts`, an async fake the test settles by hand, drives every read state without network, timers or delay; `test/__tests__/churn-risk-navigation.test.tsx` renders the real routes and checks that the home indicator and the list agree on the counts; `test/contrast.ts` resolves rendered token classes to their values and lists every text pair below AA (`pairsBelowAA`), for the `Button` and the list.

## Later changes

S1-09 moved the routes into `src/app/(manager)/`, whose layout uses a stack
without headers: home stays mounted under the list, so coming back keeps its
"atualizado às" time. This replaces what design D7 and the behavior below say
about home being created again.

## Resulting behavior

- On the home screen, the "Clientes em risco" indicator is a button ("abre a lista de clientes em risco"); the other three indicators stay as text.
- Tapping it opens "Clientes em risco": "3 alto · 2 médio", "dados de exemplo", and five rows. The first row shows "Construtora Exemplo", "Carteira de Patrícia", an "Alto" badge and "comprou 60% menos nos últimos 3 meses"; every row ends with "calculado em 23/11/2026".
- Badges show an alert triangle and "Alto" (red tokens) or an alert circle and "Médio" (amber tokens), so color is never the only signal. Long reasons and names wrap.
- While the read is pending, a spinner labeled "Carregando clientes em risco…" is the only content. With no eligible customer, the list says "Nenhum cliente em risco agora" (and "dados de exemplo" for an empty sample).
- A failed read shows "Não foi possível carregar os clientes em risco." as a polite alert and a "Tentar novamente" button; a successful retry replaces the error with the list. A reading without a list of records, or with a calculation date that is not a calendar date for a customer the list would show, is a failed read.
- "Voltar", the Android back and the browser's back return to the home screen; opened directly at `/churn-risk`, "Voltar" goes to the home screen. Returning re-creates the home screen, so its "atualizado às" shows the time of return.

## Impact

- **Navigation and deep links**: one new route, `/churn-risk`, reachable on the web and exported as a static route. The root layout is unchanged (`Slot`). S1-09 will move the route into the manager route group.
- **Components**: `IndicatorCard` and `Button` gained optional props; callers that do not pass them behave as before. The `Button` looks darker in every variant (`brand.dark`); the list is its only caller in this app, and every derived project gets the AA colors.
- **Platforms**: Android and web, checked by hand on 2026-11-26 after the rebase onto `develop`, in light and dark system modes (see Validations). The final review fixes of 2026-11-29 (seller label and unreadable reading) were checked on the web only: **Android was not checked after them**, and the screenshots in the pull request were taken before the rows said "Carteira de". iOS cannot be verified on Windows.
- **Native build**: not required. No dependency, `app.json`, config plugin or permission change: JavaScript only.
- **API and data**: no network call and no ERP access (RN-14). In sprint 3 a portal adapter implements `ChurnRiskSource` with `httpClient` and replaces `sampleChurnRiskSource`.
- **Environment, security and privacy**: no new variable or secret; sample records are fictional and say "Exemplo".
- **Accessibility**: actionable controls have a role and a label that contains their visible label (WCAG 2.5.3): "Voltar para a tela inicial", and "Tentar novamente" with the hint "Carrega a lista de clientes em risco outra vez"; the counts and the calculation dates use tabular figures; each row is one spoken sentence that names the seller through the portfolio ("carteira de Patrícia") instead of guessing a gender; the title is a header; the error is a polite alert; safe-area insets are respected. Texts this feature draws meet WCAG AA (badges 6.80:1 and 6.37:1, sample notice 4.61:1, seller and date 4.83:1, error 6.37:1), and so do its controls after the review fix: "Voltar" (ghost, `brand.dark` on `background`) 6.11:1, "Tentar novamente" (primary, `ink.inverse` on `brand.dark`) 6.66:1 and 9.18:1 pressed on `brand.pressed`; the secondary variant, unused here, 6.66:1 and 6.11:1 pressed. Before the fix they were 3.62:1 and 3.95:1. The badge icon is hidden from screen readers; the row already says "risco Alto".
- **Compatibility and risk**: `tokens.json` keeps every existing class. The home screen's update time changes after returning from the list (accepted, design D7).

## Validations executed

Run on 2026-11-26, on Node 24.21.0 and pnpm 10.24.0, after rebasing the branch onto `develop` (S1-03 merged). The `pnpm verify` steps ran one by one, with Jest serial (`jest -i`) to stay within the machine's memory:

| Command                                                   | Result                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`                                       | `All matched files use Prettier code style!`                                                                                                                                                                                                                                                                                                                            |
| `pnpm verify`                                             | typecheck and lint clean; `Test Suites: 17 passed, 17 total`, `Tests: 178 passed, 178 total`; tooling `fail 0`; OpenSpec `Totals: 2 passed, 0 failed`; skills checked (`17 skills espelhadas`)                                                                                                                                                                          |
| `pnpm test:coverage`                                      | All files: statements 95.63, branches 92.64, functions 91.93, lines 97.35                                                                                                                                                                                                                                                                                               |
| `pnpm spec:validate` (`openspec validate --all --strict`) | `✓ change/churn-risk`, `✓ change/manager-home`, `Totals: 2 passed, 0 failed (2 items)`                                                                                                                                                                                                                                                                                  |
| `pnpm build`                                              | Android, iOS and web bundled; static routes `/`, `/_sitemap`, `/churn-risk`, `/+not-found`; `Exported: dist`                                                                                                                                                                                                                                                            |
| Web at two widths, after the rebase (by hand)             | card opens `/churn-risk` with the same "3 alto · 2 médio"; browser back and "Voltar" return to `/`; light and dark system modes readable (the app has no dark tokens until the v2 migration)                                                                                                                                                                            |
| Android by hand (Expo Go, SDK 57), after the rebase       | home shows "Semana passada" and "Hoje" with the "3 alto · 2 médio" card; the card opens the list with "3 alto · 2 médio", "dados de exemplo", five rows, both badges and a wrapped long reason; "Voltar" and the system back return home; dark system mode keeps both screens light and readable. Screenshots of the home and the list are attached to the pull request |

The empty state, the error and the retry cannot be reached by hand while the sample records are fixed; the screen and hook tests cover them.

`pnpm run doctor` did not run: this change touches no dependency and no `app.json`.

Each slice (A calendar date and selection, B source and hook, C list, badge and tokens, D route and home indicator) ran Red, Green and Refactor with a confirmation between phases. Mutations checked the tests: 12, 10, 14 and 7 mutations in slices A to D; every survivor led to a fix — a redundant guard removed (A), tests added for the century leap year (A), a stale failed read (B), the row being one accessible element (C) and back not stacking a second home screen (D). In slice D the surviving `Stack` → `Slot` mutation showed that the `Slot` already keeps the back history, and the task owner chose to keep it.

### After the pull request review (2026-11-27)

The review of PR #4 asked for AA contrast on the list's controls, an icon on the band badge and auditable Red evidence: slice F (tasks 6.1 to 6.5). A second review of the task against the code then found two more gaps, fixed before the reply as slice G (tasks 6.6 to 6.9): the retry was announced as "Tentar carregar os clientes em risco novamente", which does not contain its visible label "Tentar novamente" (WCAG 2.5.3), and the counts and dates did not use the tabular figures the overview uses. Final gates, after both slices, on Node 24.21.0 and pnpm 10.24.0, with Jest serial (`-i`):

| Command                                               | Result                                                                                                                                                                                                              |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`                                   | `All matched files use Prettier code style!`                                                                                                                                                                        |
| `pnpm verify` (steps one by one)                      | typecheck and lint clean; `Test Suites: 17 passed, 17 total`, `Tests: 190 passed, 190 total`; tooling `pass 29`, `fail 0`; OpenSpec `Totals: 2 passed, 0 failed (2 items)`; skills `17 skills espelhadas`           |
| `pnpm test:coverage`                                  | All files: statements 95.71, branches 92.64, functions 92.06, lines 97.40                                                                                                                                           |
| `pnpm build`                                          | static routes `/`, `/_sitemap`, `/churn-risk`, `/+not-found`; `Exported: dist`                                                                                                                                      |
| Web, exported build at 360 and 390 px, light and dark | the list shows the triangle on "Alto", the circle on "Médio", "Voltar" in `brand.dark` and tabular figures in the counts and dates; dark mode renders the same light screen (no dark tokens until the v2 migration) |
| Mutation: ghost label back to `text-brand`            | the `Button` and list contrast tests fail with `ghost: #4684C0 on #F5F5F5 3.62:1` and `Voltar: #4684C0 on #F5F5F5 3.62:1`                                                                                           |

### Red evidence

**Slice F, captured during the cycle.** Tests committed in `c518f7e`, before the implementation in `8c76549`:

```text
$ pnpm test src/shared/components/__tests__/button.test.tsx -t "label contrast" -i
  ✕ keeps the primary label at WCAG AA contrast, at rest and while pressed
      + "#FFFFFF on #4684C0: 3.95:1"
  ✕ keeps the secondary label at WCAG AA contrast, at rest and while pressed
      + "#4684C0 on #FFFFFF: 3.95:1", "#4684C0 on #F5F5F5: 3.62:1"
  ✕ keeps the ghost label at WCAG AA contrast, at rest and while pressed
  ✓ changes the primary fill while pressed, so the press shows
  ✓ changes the secondary fill while pressed, so the press shows
Tests:       3 failed, 5 skipped, 2 passed, 10 total

$ pnpm test src/features/churn-risk/__tests__/churn-risk-screen.test.tsx -t "icon" -i
  ✕ draws the high band, Alto, with an alert triangle icon in its token color
      Unable to find an element with testID: risk-band-icon-triangle
  ✕ draws the medium band, Médio, with an alert circle icon in its token color
      Unable to find an element with testID: risk-band-icon-circle
  ✕ hides the band icon from screen readers, which hear the band name
Tests:       3 failed, 23 skipped, 26 total

$ pnpm test src/features/churn-risk/__tests__/churn-risk-screen.test.tsx -t "WCAG AA contrast on the list" -i
  ✕ keeps the back and retry labels at WCAG AA contrast on the list, at rest and pressed
      + "Voltar: #4684C0 on #F5F5F5 3.62:1", "Tentar novamente: #FFFFFF on #4684C0 3.95:1"
Tests:       1 failed, 25 skipped, 26 total
```

The two "press shows" tests pass in Red by design: they guard against a fix that would use the same color at rest and while pressed. Green on `8c76549`: the same three commands report `5 passed`, `3 passed` and `1 passed`.

**Slice G, captured during the cycle.** Tests committed in `be3f903`, before the implementation in `811ec47`:

```text
$ pnpm test src/shared/components/__tests__/button.test.tsx -t "accessibility" -i
  ✓ announces the accessibility label and keeps the visible label
  ✕ gives screen readers the accessibility hint
      Expected: "Carrega a lista de clientes em risco outra vez"
      Received: undefined
Tests:       1 failed, 9 skipped, 1 passed, 11 total

$ pnpm test src/features/churn-risk/__tests__/churn-risk-screen.test.tsx -t "retry|voice control|tabular figures" -i
  ✕ shows an understandable error and an accessible retry when the read fails
  ✕ loads again on retry and replaces the error with the list
  ✕ shows the error again when the retry fails too
  ✕ keeps the back and retry labels at WCAG AA contrast on the list, at rest and pressed
      Unable to find an element with role: button, name: Tentar novamente
  ✕ names each control with its visible label, so voice control finds it
      Expected substring: "Tentar novamente"
      Received string:    "Tentar carregar os clientes em risco novamente"
  ✕ draws the counts and the calculation dates with tabular figures
      Received has value: undefined
Tests:       6 failed, 22 skipped, 28 total
```

The first `Button` test passes in Red: only its example changed, to a label that its spoken name contains. Green on `811ec47`: `2 passed` and `6 passed`; full suite `190 passed` after the refactor `87dfb72`.

**Slices A to D, reproduced on 2026-11-27, after the fact.** The outputs of the original Red runs were not kept. These are **later reproductions, not captures of the original runs**: each one checks out the commit before the slice's implementation in a temporary worktree, applies the slice's test files from the implementation commit (slice B committed its tests on their own, so it runs as is), and runs `jest -i` on those files. A and C mostly fail because the module under test did not exist yet, not on an assertion; that is recorded as it happened.

| Slice | Production code at | Tests from | Command                                                                                                                                                                               | Result                                                                                                                                                                                                                                                                                                                    |
| ----- | ------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A     | `1375d72`          | `e22f16c`  | `jest -i src/shared/utils/__tests__/time.test.ts src/features/churn-risk/__tests__/select-at-risk.test.ts`                                                                            | `Tests: 6 failed, 4 passed, 10 total`. `Cannot find module '../select-at-risk'`; `TypeError: (0 , _time.formatCalendarDate) is not a function`, and for the invalid dates `Expected constructor: RangeError`, `Received constructor: TypeError`. The 4 passing tests cover the functions that already existed             |
| B     | `6afb082`          | `6afb082`  | `jest -i src/features/churn-risk/__tests__/source.test.ts src/features/churn-risk/__tests__/use-churn-risk.test.ts`                                                                   | `Tests: 15 failed, 15 total`, all on assertions against the stubs, e.g. `Expected: true`, `Received: false` (sample flag), `Expected: "success"`, `Received: "loading"`, `Expected length: 5`, `Received length: 0`                                                                                                       |
| C     | `17e87d4`          | `515217d`  | `jest -i src/features/churn-risk/__tests__/{churn-risk-screen.test.tsx,no-literal-colors.test.ts,use-churn-risk.test.ts} src/shared/components/__tests__/button.test.tsx`             | `Tests: 2 failed, 13 passed, 15 total`. The list suite does not run: `Cannot find module '../index'`. On assertions: `Unable to find an element with role: button, name: Tentar carregar os clientes em risco novamente` (`Button`) and the color scan, `Received: ["hooks/use-churn-risk.ts", …]` without the components |
| D     | `515217d`          | `cb4e02d`  | `jest -i src/features/churn-risk/__tests__/churn-risk-screen.test.tsx src/features/manager-home/__tests__/manager-home-screen.test.tsx test/__tests__/churn-risk-navigation.test.tsx` | `Tests: 2 failed, 70 passed, 72 total`. On assertions: `Unable to find an element with role: button, name: Clientes em risco, 3 alto · 2 médio, dados de exemplo`. The navigation suite does not run: `Could not locate module @/app/churn-risk`. The list suite's changes were test adjustments and pass                 |

The full outputs are attached to the pull request.

### Final review fixes (2026-11-29)

A last review of the pull request found two ways a reading could break the list and one unclear label: without `records` the list stayed loading, a date such as `2026-11-23T00:00:00Z` broke the screen while it drew, and the seller's name had no visible label (tasks 7.1 to 7.6). None of them happens with the fixed sample records.

**Red**, captured during the cycle, tests committed in `0c592ef` before the implementation:

```text
$ pnpm test src/features/churn-risk -i
  ● ChurnRiskScreen › sample list › shows Construtora Exemplo, Carteira de Patrícia, Alto and the reason on the first row
    Unable to find an element with text: Carteira de Patrícia
  ● ChurnRiskScreen › seller label › labels the seller of every row as the owner of the portfolio
    Unable to find an element with text: Carteira de Patrícia
  ● ChurnRiskScreen › unreadable data › shows the error and the retry instead of a date it cannot print
    RangeError: Expected a YYYY-MM-DD date, received "2026-11-23T00:00:00Z".
  ● useChurnRisk › reports an error when the reading has no list of records
    TypeError: records is not iterable
  ● useChurnRisk › reports an error when a listed date is not a calendar date
Test Suites: 2 failed, 3 passed, 5 total
Tests:       5 failed, 55 passed, 60 total
```

"succeeds when only records it does not list have bad dates" passes in Red by design: it guards against a fix that would validate every record received.

**Green.** The first run on the implementation reported `1 failed, 59 passed`: the label test expected the sellers in the order of the sample file, not the order of the list. The test was corrected in `99e0d51`, and with the implementation of `e59dc29` the same command reports `Test Suites: 5 passed, 5 total`, `Tests: 60 passed, 60 total`.

**Refactor:** no refactor needed.

Gates on Node 24.12.0 and pnpm 10.24.0, with the `pnpm verify` steps run one by one and Jest serial (`-i`):

| Command                                                                    | Result                                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`                                                        | `All matched files use Prettier code style!`                                                                                                                                                                                                                           |
| `pnpm verify` (steps one by one)                                           | typecheck and lint clean; `Test Suites: 17 passed, 17 total`, `Tests: 195 passed, 195 total`; tooling `pass 29`, `fail 0`; OpenSpec 2 passed                                                                                                                           |
| `pnpm test:coverage`                                                       | All files: statements 95.77, branches 92.64, functions 92.06, lines 97.44                                                                                                                                                                                              |
| `pnpm build`                                                               | static routes `/`, `/_sitemap`, `/churn-risk`, `/+not-found`; `Exported: dist`                                                                                                                                                                                         |
| Web, exported build in headless Edge at 360 and 390 px, light and dark     | the card opens the list; five rows say "Carteira de …"; "Voltar", the browser back and a direct `/churn-risk` followed by "Voltar" reach `/`; no horizontal overflow; no console error; both badges and "Voltar" readable, and dark mode renders the same light screen |
| Web, a customer and a seller name stretched in the page, at 360 and 390 px | both wrap and the badge keeps its width and place                                                                                                                                                                                                                      |

The retry button and the error cannot be reached by hand with the fixed samples; the tests cover them. Android was not checked after these fixes.

## Related artifacts

- Proposal: `openspec/changes/churn-risk/proposal.md`
- Specification: `openspec/changes/churn-risk/specs/churn-risk/spec.md`
- Design: `openspec/changes/churn-risk/design.md` (D1–D10, risks, open questions)
- Tasks: `openspec/changes/churn-risk/tasks.md`
- ADR: Not applicable. The change adds one feature behind its own `index.ts`, a route, five color tokens, two optional props on shared components and AA colors for the shared `Button` (`brand.dark`, `brand.pressed`), all reversible by reverting the pull request; the v2 token migration replaces the `Button` colors anyway (design D10). The source contract (`ChurnRiskSource`) is internal to the feature, not an API contract: the portal API and its `openapi.json` define the real contract in sprint 3. No dependency or provider is added, no security, privacy or compatibility invariant is set, and the one contested choice (`Slot` versus `Stack`) is local, reversible and recorded in design D7 (`docs/adr/README.md`).

## Usage

Run `pnpm start` and open the app in Expo Go (SDK 57), or `pnpm web`, then tap "Clientes em risco" on the home screen; on the web, `/churn-risk` opens the list directly. To serve real records in sprint 3, write an adapter that implements `ChurnRiskSource` with `httpClient` and pass it as the `source` prop of `ChurnRiskScreen` (or as the hook's default) with `isSample: false`; the "dados de exemplo" notice follows that flag. Pass a stable source (defined at module level): the hook reads again whenever the source's identity changes, so an inline arrow would read on every render. The adapter must validate the whole response first (design D4): a record without `seller` or with a `reason` that is not text still breaks the screen, an unknown band drops out silently, and a date in another format disturbs the choice of the most recent record.

## Implementation notes

- `renderRouter` from `expo-router/testing-library` calls Testing Library 14's async `render` without awaiting it; the navigation test awaits the returned object and keeps its router helpers. It also mocks `@/styles/global.css` (Jest cannot parse CSS) and uses the library mock of `react-native-safe-area-context`.
- In Testing Library 14, `fireEvent` is async: an un-awaited press leaves an `act()` open that leaks into the next test ("overlapping act() calls"). This change's tests await it; the template's older `button.test.tsx` does not and was left as it was.
- Open with the PM: the date display "calculado em DD/MM/AAAA" on every row (design, Open Question 4) and the questions the PRD itself leaves open for week 3.
