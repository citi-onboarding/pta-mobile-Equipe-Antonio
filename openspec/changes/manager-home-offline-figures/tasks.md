## 1. SDD

- [x] 1.1 Validate proposal and specification deltas and review the authentication impact.
- [x] 1.2 Load the DistriLux design guidance before changing the interface.

## 2. Red, Green and Refactor

- [x] 2.1 With each phase explicitly confirmed, write and observe failing storage tests T10, T15 and T18, implement the storage boundary, and refactor while green.
- [x] 2.2 Repeat the cycle for session cleanup and key-aware fakes, T11–T13, T16, T17 and T21. Preserve the existing token assertions.
- [x] 2.3 Repeat the cycle for the dashboard hook, T01, T05, T07, T08 and T14.
- [x] 2.4 Repeat the cycle for date formatting, notice, cards and protected-route composition, T02–T04, T06, T09, T19, T20 and T22. Complete the routed offline assertions for T10–T13.

## 3. Consolidation

- [x] 3.1 Run focused tests, format check, verify, coverage, build, strict OpenSpec validation and Expo Doctor.
- [x] 3.2 Verify Android in airplane mode through restart and sign-out. Bruno (not the author) checked it on `274b7d2` on a physical Android device: offline reopen with the dated figures, first use offline, sign-out, account switch, expired session (401), and both themes. Antonio accepted the 2-hour limit as covered by the unit tests, without a device check, and approved the merge without the screenshot or the second screen size. Antonio checked iOS on `d7dfa41`, before the 2-hour limit existed.
- [x] 3.3 Write the change summary and ADR and obtain independent review.
- [x] 3.4 Check the web export at two sizes in light and dark and capture the results.

## 4. Review corrections

- [x] 4.1 Hide and erase saved figures on the offline view 2 hours after the request that produced them (record version 2 with `sessionActiveAt`), with a timer while the view is open and a new read on foreground entry; the validated dashboard fallback keeps reading without the limit. Red, then green.
- [x] 4.2 Update ADR-0004, this design, the specifications and the change summary; restore the sample-data `manager-home` change specification to its `develop` text.

Archiving requires separate explicit permission.
