## Why

The sales manager (Fernanda, role MANAGER) needs to know which customers are drifting away, who looks after them and why, without leaving her phone (US-016 acceptance criterion 2, DocuData task S1-08, Must). The churn model only exists in sprint 3, so this change builds the list on a few clearly fictional customers, already in the shape the model will return (RN-20). In sprint 3 only the source of the records changes. The list is needed on `develop` for the Thursday demo.

## What Changes

- Add the `churn-risk` capability: a read-only list of active customers at high or medium churn risk. Each row shows the customer, the responsible seller, the risk band (a colored badge with an alert icon and its name written in it), the main reason in plain language and the date the risk was calculated.
- Mark the list as sample data ("dados de exemplo") while the records are fixed, and distinguish the calculation date of each record from the moment the screen is opened.
- Cover the four states of a read: loading, success with customers, success with nobody at risk ("Nenhum cliente em risco agora"), and failure with an accessible retry action. Local samples work offline.
- Add semantic color tokens for the high and medium bands to `src/styles/tokens.json`.
- Bring the shared `Button` labels to WCAG AA contrast with `brand.dark` and a new `brand.pressed` token (added after the pull request review).
- Add a route that only renders the list, with normal back navigation to the overview.
- Make the "Clientes em risco" indicator of the overview open the list (integration agreed with the task owner: it ships in this pull request, because S1-03 is already merged into `develop` and this branch is rebased onto it). The overview indicator and the list show the same high and medium counts from the same agreed sample set: 3 high and 2 medium.

### Decisions agreed with the task owner

| Decision         | Agreed                                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------------------- |
| Integration time | The overview indicator opens the list in this pull request, not in a later one                           |
| Demo counts      | 3 high and 2 medium (5 customers), the numbers S1-03 already shows; not the 4 of the task's example text |
| Route path       | `/churn-risk`, in `src/app/churn-risk.tsx`; S1-09 later moves it into the manager route group            |

### Traceability to the task and the PRD

| Task checklist item (S1-08)                      | Covered by                                      |
| ------------------------------------------------ | ----------------------------------------------- |
| Feature churn-risk com index.ts e \_\_tests\_\_  | Design: module layout (R3, R7)                  |
| Formato de cliente em risco conforme a RN-20     | Requirement: risk record; design D1             |
| Lista com estados de carregando, vazio e erro    | Requirements: loading, empty and failed reads   |
| Selo de faixa com as cores dos tokens            | Requirement: risk band badge; design D5         |
| Aviso "dados de exemplo"                         | Requirement: sample data notice                 |
| Rota churn-risk ligada ao cartão da tela inicial | Requirement: opening the list from the overview |
| Acessibilidade nos itens tocáveis                | Requirement: accessibility                      |
| Print do celular no PR, revisado pelo Kaio       | Task 5 (consolidation)                          |

| PRD reference | How this change relates                                                                                                                            |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| US-016 AC 2   | Covered: the list with customer, seller, band and main reason.                                                                                     |
| RN-18, RN-20  | Define what the band and the reason mean once real; the samples only reproduce the shape. Scoring and the weekly recalculation belong to sprint 3. |
| RN-14         | The app calls no ERP; this change makes no network call at all.                                                                                    |

## Capabilities

### New Capabilities

- `churn-risk`: the manager's list of customers at high or medium churn risk in the app: the risk record, ordering and eligibility, the band badge, the sample-data notice, the calculation date, the loading, empty and error states with retry, the opening from the overview indicator and the accessibility of the list.

### Modified Capabilities

None. `openspec/specs/` holds no capability yet: `manager-home` is still an active change, so the overview indicator's new behavior (opening the list) is specified here, in `churn-risk`, and not as a delta against a spec that does not exist yet.

## Impact

- **In scope:** the churn-risk feature, a thin route, the semantic badge tokens, accessible interactions, the local sample source, state handling, tests, and the overview indicator opening the list.
- **Out of scope (non-goals):** model training or scoring; the weekly recalculation; ERP or portal calls; authentication and the managers-only rule (S1-09); the S1-09 route-group migration; customer actions such as "Registrar contato"; search, sorting controls, updates and deletion of records; the customer detail screen.
- **States:** loading, error, empty and success are covered. Offline is covered because the samples are local. Permission denied belongs to S1-09.
- **Navigation and deep links:** one new route, `/churn-risk`; the root layout keeps expo-router's `Slot`, which already keeps a back history, so the system back, the browser's back and a visible back control all return to the overview. The URL is reachable on the web.
- **API contract:** none yet. The record has the shape RN-20 gives the model's output, so sprint 3 replaces only the source (a portal adapter).
- **Environment, security and privacy:** no secrets, no new `EXPO_PUBLIC_*` variable, no personal data (names are fictional and carry the word "Exemplo"). No ERP access (RN-14). No device permission and no on-device persistence.
- **Accessibility:** every actionable control has an accessibility role and label; each badge shows an alert icon and writes the band name, so color is never the only signal; the texts this feature draws and the labels of its controls meet WCAG AA contrast, the latter after moving the shared `Button` to `brand.dark` (design D10); safe-area insets are respected.
- **Platforms:** Android and web are verified locally at two sizes each; iOS cannot be verified on Windows.
- **Native build:** not required. No dependency, `app.json`, config plugin or permission changes: JavaScript only.
- **Documentation:** change summary in `docs/changes/churn-risk.md`. ADR not applicable: the change is local to one feature, reversible, and its one trade-off (the source boundary) is recorded in the design.
