## 1. SDD

- [x] 1.1 Validate the proposal, the specification delta and the design with `pnpm spec:validate`.
- [x] 1.2 Obtain the independent prompt review (task S2-30, gate 1).

## 2. Red, Green and Refactor

- [x] 2.1 Write the hook tests first and watch them fail on the assertion: same-day return reads again, unknown connection reads nothing, two returns with a reading in flight send one pair, a failed reading keeps the numbers, saved numbers are replaced, going to the background reads nothing, and the listener is removed on unmount.
- [x] 2.2 Implement the foreground listener, the redraw, the connection check and the in-flight guard in `useManagerNumbers`; refactor while green.
- [x] 2.3 Write the integration tests with a fake clock and fake `AppState`: the day change with a connection (dated time during the reading, new time after it) and the return without a connection (dated time, notice, no request), plus what the device stores; then make them pass.
- [x] 2.4 Write the route test for an expired session on return and make it pass without changing `SessionProvider`.

## 3. Consolidation

- [ ] 3.1 Run focused tests, `pnpm format:check`, `pnpm verify` and `pnpm test:coverage`.
- [ ] 3.2 Review the overview with `citi-distrilux-design` and check it by hand on Android and the web, light and dark: leave the app, come back, with and without a connection. Record who checked it and when.
- [ ] 3.3 Write `docs/changes/manager-home-return-refresh.md` and the index entry; evaluate the ADR (expected: not applicable, local and reversible).
- [ ] 3.4 Obtain the independent diff review (task S2-30, gate 2).

Archiving requires separate explicit permission. This change adds a requirement to `manager-home`, whose earlier changes (`manager-home`, `manager-home-real-numbers`, `manager-home-offline-figures`) are not archived yet: archive it after them.
