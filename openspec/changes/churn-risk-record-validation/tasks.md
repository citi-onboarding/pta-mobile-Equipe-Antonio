## 1. SDD

- [x] 1.1 Validate the proposal, the specification delta and the design with `pnpm spec:validate`.
- [x] 1.2 Load `citi-distrilux-design` before changing the screen.
- [x] 1.3 Obtain the independent prompt review (task S2-30, gate 1).

## 2. Red, Green and Refactor

- [x] 2.1 Write the record check tests first and watch them fail on the assertion: each invalid field, an unknown or upper-case band, non-calendar dates, a non-object element, a non-array input, the rejected count, and the sample source with no rejected record. Implement `schemas.ts` and the source; refactor while green.
- [x] 2.2 Write the hook and screen tests first and watch them fail: the left-out notice (singular, plural, none, every record left out, not while loading or after a failure), a rejected record that does not replace a valid one, the date that no longer fails the read, the loading announcement on opening and on retry, long lists drawn by demand, and nothing stored on the device. Implement the hook and the screen with `FlatList`; refactor while green.

## 3. Consolidation

- [ ] 3.1 Review the interface with `citi-distrilux-design` in light and dark color schemes.
- [ ] 3.2 Run focused tests, `pnpm format:check`, `pnpm verify` and `pnpm test:coverage`.
- [ ] 3.3 Check by hand on Android and the web, light and dark, and with TalkBack the loading announcement. Record who checked it and when.
- [ ] 3.4 Write `docs/changes/churn-risk-record-validation.md` and the index entry; evaluate the ADR (expected: not applicable, local and reversible).
- [ ] 3.5 Obtain the independent diff review (task S2-30, gate 2).

Archiving requires separate explicit permission. The MODIFIED requirements build on the `churn-risk` change, which is not archived yet: archive this change after it.
