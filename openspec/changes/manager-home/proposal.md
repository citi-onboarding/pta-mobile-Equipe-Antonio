## Why

The sales manager (Fernanda, role MANAGER) spends much of the week visiting customers and needs the main commercial numbers on her phone (US-016, Must). DocuData task S1-03 delivers the app's first screen with fixed sample numbers, so the team can run the app on Expo Go, agree on the layout, and plug in the real numbers when the portal API serves them (sprint 3).

## What Changes

- Add the `manager-home` capability: an overview with four indicators, in the order the task lists them:
  1. revenue of the last closed week (Monday to Sunday, Recife time), with its change against the week before it;
  2. comparison with the week before it: the percentage change and that week's revenue;
  3. late customers today: how many, and the overdue total;
  4. customers at churn risk today: how many at high and at medium risk.
- Name the week the revenue covers in a title ("Semana passada (16/11 a 22/11)") and put the other two indicators under the title "Hoje", as the client decided at the kickoff on 25/11/2026.
- Mark every indicator as sample data ("dados de exemplo") while the numbers are fixed, and show the time the numbers were obtained ("atualizado às HH:MM").
- Tell the manager when the phone has no internet ("Sem conexão") and keep the numbers on screen.
- Show money in reais from integer cents (RN-13) through a formatter the whole app will reuse.
- Remove the boilerplate's disposable `example` feature; the app opens on the new overview.

### Traceability to the task and the PRD

| Task checklist item (S1-03)                       | Covered by                                                                                |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| App rodando no Expo Go                            | Manual check (task 5.2)                                                                   |
| Feature manager-home com index.ts e \_\_tests\_\_ | Design: module layout (R3, R7)                                                            |
| 4 cartões conforme o protótipo                    | Requirements: weekly revenue, previous week comparison, late customers, at-risk customers |
| currency.ts com teste (R$ 1.234,56)               | Requirement: money formatting                                                             |
| Aviso "dados de exemplo" visível                  | Requirement: sample data and update time                                                  |
| Mensagem de sem conexão                           | Requirement: no-connection notice                                                         |
| Nenhuma cor escrita direto no componente          | Design: design tokens (R6), enforced by an automated check                                |
| Feature de exemplo removida                       | Task 4.2                                                                                  |
| Print do celular no PR, revisado pelo Alam        | Task 5.5                                                                                  |

| PRD reference       | How this change relates                                                                                                                                                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| US-016 AC 1         | Partially: the four numbers are shown, with sample data. Login with the portal credentials is S1-09.                                                                                                                                                            |
| US-016 AC 2         | Not in scope: the at-risk list opened from the risk indicator is S1-08.                                                                                                                                                                                         |
| US-016 AC 3         | Not in scope: "access only for management" is S1-09.                                                                                                                                                                                                            |
| US-016 AC 4         | Not in scope: pull-to-refresh against the portal API needs the API (sprint 3).                                                                                                                                                                                  |
| US-016 AC 5         | Partially: the no-connection message is shown and the numbers stay. Keeping the last numbers between app launches needs the API (sprint 3).                                                                                                                     |
| US-013              | The client's answer at the kickoff (25/11/2026) sets the week: the last closed week, Monday to Sunday, in Recife time (design D8). The PRD still says "semana atual"; the PM updates it.                                                                        |
| RN-13               | Money is integer cents end to end and becomes reais only on screen.                                                                                                                                                                                             |
| RN-14               | The app calls no ERP and no API in this change. To tell whether the internet answers, the connection library makes its own request on iOS (to clients3.google.com) and on the web (to the app's own address); on Android it reads the operating system's check. |
| RN-17, RN-18, RN-20 | Define what the numbers mean once they are real; the sample numbers only reproduce their shape.                                                                                                                                                                 |

## Capabilities

### New Capabilities

- `manager-home`: the sales manager's weekly overview in the app — the four indicators, the sample-data notice, the update time, the no-connection notice, and how money is shown.

### Modified Capabilities

None. `openspec/specs/` holds no capability yet.

## Impact

- **In scope:** the four indicators, the sample-data notice, the update time, the no-connection notice, money formatting, the design tokens the screen needs, removal of the example feature, the week shown and the "Hoje" title, tabular figures for amounts and counts.
- **Out of scope (non-goals):** login and the managers-only rule (S1-09); the at-risk list and tapping the risk indicator (S1-08); notices (US-017, Should); pull-to-refresh and real numbers (sprint 3); the prototype's greeting with the manager's name (needs the session from S1-09) and its "Por vendedor" card (not in the task).
- **States:** loading, error and empty states from the API are not applicable: this change makes no request to the API. Permission denied (a user who is not a manager) belongs to S1-09.
- **Navigation and deep links:** the index route opens the overview; no new routes, no new deep links.
- **API contract:** none yet. The sample numbers have the shape the API is expected to return, so sprint 3 replaces only their source.
- **Environment, security and privacy:** no secrets, no new `EXPO_PUBLIC_*` variable, no personal data in the sample numbers. No ERP access (RN-14).
- **Accessibility:** each indicator is read as one item by screen readers; the no-connection notice is said by the screen reader when the connection is lost (checked on Android with TalkBack; iOS not verified); text contrast meets WCAG AA; the week and "Hoje" titles are read as headers.
- **Platforms:** Android and web are verified locally; iOS cannot be verified on Windows.
- **Native build:** required. `@react-native-community/netinfo` is a native module, so this change cannot ship as a JavaScript-only update to an existing native build. Expo Go for SDK 57 already includes it (it is listed in `expo/bundledNativeModules.json`).
- **Documentation:** change summary in `docs/changes/manager-home.md`. ADR not applicable: the change is local to one feature and reversible.
