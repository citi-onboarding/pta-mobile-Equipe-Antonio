## Why

The list of customers at churn risk is about to receive real records (F27, sprint 3). Today a record without a seller breaks the list while it draws, and a record with an unknown band disappears without a word. The list also draws every row at once and does not announce its loading state to TalkBack and VoiceOver. The list must be ready for real data before the real source arrives (US-016, RN-18, RN-20).

## What Changes

- Every record is checked before it reaches the list: customer, seller, band, reason and calculation date. A record that fails the check is left out, and the list says how many were left out: "1 registro com problema não aparece", "2 registros com problema não aparecem".
- A calculation date that is not a calendar date now leaves only that record out, with the notice, instead of failing the whole read. A read whose answer has no list of records still fails, with the error and the retry action.
- Long lists draw their rows as they are needed instead of all at once.
- The loading state is announced by TalkBack and VoiceOver when the list starts a read, on opening and on retry.
- The calculation date stays on each row as "calculado em DD/MM/AAAA" (decision D2 of task S2-30).
- Non-goals: the real source of the records (F27); a list-level date; reloading the list on return to the app; changes to the API; announcing the loading state on the web.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `churn-risk`: adds the record check and the left-out notice and long-list drawing; changes when a read counts as failed; adds the loading announcement scenario.

## Impact

- Code: `src/features/churn-risk/` (a new `schemas.ts`, the source, the reading type, the hook and the screen) and their tests.
- Navigation and deep links: none. API contract: none yet; the check is the contract the F27 source will use. Environment: none.
- Security and privacy: nothing is stored on the device; the notice shows only a count, never the content of a rejected record; test data stays fictional.
- Accessibility: the loading state is announced on Android and iOS; the left-out notice is text, not color alone, with the caution icon and tone of the "dados de exemplo" notice.
- Native build: not needed. JavaScript only: no dependency, config plugin, permission or `app.json` change.
- Documentation: `docs/changes/churn-risk-record-validation.md` and the index in `docs/changes/README.md`.
