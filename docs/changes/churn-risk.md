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
  - `hooks/use-churn-risk.ts` reads the source and tracks loading, success, error and retry; only the most recent read may change the state.
  - `components/` draws the list, a row (one accessible element, read as "Construtora Exemplo, carteira de Patrícia, risco Alto, …") and the band badge.
- **`src/shared/utils/time.ts`**: `formatCalendarDate` turns `"2026-11-23"` into `"23/11/2026"` by rearranging text, never through `Date`, and throws `RangeError` for anything that is not a real calendar date.
- **`src/shared/components/button.tsx`**: an optional `accessibilityLabel`, so a short visible label ("Voltar") can be announced in full ("Voltar para a tela inicial").
- **`src/styles/tokens.json`**: semantic tokens `risk.high.{soft,strong}` and `risk.medium.{soft,strong}`; existing classes are unchanged.
- **`src/features/manager-home/`**: `IndicatorCard` takes an optional `onPress` and hint and then renders a pressable with the `button` role; `ManagerHomeScreen` takes an optional `onOpenRiskList` and passes it to the risk indicator alone. The feature does not import `churn-risk` and does not know its path (R2).
- **Routes**: `src/app/churn-risk.tsx` renders the screen and supplies back navigation (`router.back()` with history, `router.replace("/")` without); `src/app/index.tsx` points the risk indicator at `/churn-risk`. The root layout keeps expo-router's `Slot`, which already keeps a back history (design D7).
- **Tests**: `test/mocks/manual-async.ts`, an async fake the test settles by hand, drives every read state without network, timers or delay; `test/__tests__/churn-risk-navigation.test.tsx` renders the real routes and checks that the home indicator and the list agree on the counts.

## Resulting behavior

- On the home screen, the "Clientes em risco" indicator is a button ("abre a lista de clientes em risco"); the other three indicators stay as text.
- Tapping it opens "Clientes em risco": "3 alto · 2 médio", "dados de exemplo", and five rows. The first row shows "Construtora Exemplo", "Patrícia", an "Alto" badge and "comprou 60% menos nos últimos 3 meses"; every row ends with "calculado em 23/11/2026".
- Badges write "Alto" (red tokens) or "Médio" (amber tokens), so color is never the only signal. Long reasons and names wrap.
- While the read is pending, a spinner labeled "Carregando clientes em risco…" is the only content. With no eligible customer, the list says "Nenhum cliente em risco agora" (and "dados de exemplo" for an empty sample).
- A failed read shows "Não foi possível carregar os clientes em risco." as a polite alert and a "Tentar novamente" button; a successful retry replaces the error with the list.
- "Voltar", the Android back and the browser's back return to the home screen; opened directly at `/churn-risk`, "Voltar" goes to the home screen. Returning re-creates the home screen, so its "atualizado às" shows the time of return.

## Impact

- **Navigation and deep links**: one new route, `/churn-risk`, reachable on the web and exported as a static route. The root layout is unchanged (`Slot`). S1-09 will move the route into the manager route group.
- **Components**: `IndicatorCard` and `Button` gained optional props; callers that do not pass them behave as before.
- **Platforms**: Android and web, checked by hand on 2026-11-26 after the rebase onto `develop`, in light and dark system modes (see Validations). iOS cannot be verified on Windows.
- **Native build**: not required. No dependency, `app.json`, config plugin or permission change: JavaScript only.
- **API and data**: no network call and no ERP access (RN-14). In sprint 3 a portal adapter implements `ChurnRiskSource` with `httpClient` and replaces `sampleChurnRiskSource`.
- **Environment, security and privacy**: no new variable or secret; sample records are fictional and say "Exemplo".
- **Accessibility**: actionable controls have a role and a label; each row is one spoken sentence that names the seller through the portfolio ("carteira de Patrícia") instead of guessing a gender; the title is a header; the error is a polite alert; safe-area insets are respected. Texts this feature draws meet WCAG AA (badges 6.80:1 and 6.37:1, sample notice 4.61:1, seller and date 4.83:1, error 6.37:1). **Known limitation**: the shared `Button` labels are below AA (ghost 3.62:1, primary 3.95:1); this predates the change and is fixed in a separate task.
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

## Related artifacts

- Proposal: `openspec/changes/churn-risk/proposal.md`
- Specification: `openspec/changes/churn-risk/specs/churn-risk/spec.md`
- Design: `openspec/changes/churn-risk/design.md` (D1–D9, risks, open questions)
- Tasks: `openspec/changes/churn-risk/tasks.md`
- ADR: Not applicable. The change adds one feature behind its own `index.ts`, a route, four color tokens and two optional props on shared components, all reversible by reverting the pull request. The source contract (`ChurnRiskSource`) is internal to the feature, not an API contract: the portal API and its `openapi.json` define the real contract in sprint 3. No dependency or provider is added, no security, privacy or compatibility invariant is set, and the one contested choice (`Slot` versus `Stack`) is local, reversible and recorded in design D7 (`docs/adr/README.md`).

## Usage

Run `pnpm start` and open the app in Expo Go (SDK 57), or `pnpm web`, then tap "Clientes em risco" on the home screen; on the web, `/churn-risk` opens the list directly. To serve real records in sprint 3, write an adapter that implements `ChurnRiskSource` with `httpClient` and pass it as the `source` prop of `ChurnRiskScreen` (or as the hook's default) with `isSample: false`; the "dados de exemplo" notice follows that flag. Pass a stable source (defined at module level): the hook reads again whenever the source's identity changes, so an inline arrow would read on every render.

## Implementation notes

- `renderRouter` from `expo-router/testing-library` calls Testing Library 14's async `render` without awaiting it; the navigation test awaits the returned object and keeps its router helpers. It also mocks `@/styles/global.css` (Jest cannot parse CSS) and uses the library mock of `react-native-safe-area-context`.
- In Testing Library 14, `fireEvent` is async: an un-awaited press leaves an `act()` open that leaks into the next test ("overlapping act() calls"). This change's tests await it; the template's older `button.test.tsx` does not and was left as it was.
- Open with the PM: the date display "calculado em DD/MM/AAAA" on every row (design, Open Question 4) and the questions the PRD itself leaves open for week 3.
