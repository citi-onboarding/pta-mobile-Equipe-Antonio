## 1. SDD

- [x] 1.1 Define the proposal, design, and observable deltas for visual identity and auth against the verified mobile develop base.
- [x] 1.2 Obtain approval of the shell token inventory and validate the OpenSpec deltas with `openspec validate mobile-visual-identity --strict`.

## 2. Red

- [x] 2.1 After explicit Red confirmation, extend theme provider and app provider tests for stable variables, system changes, explicit overrides, restoration across sign-out and relaunch, invalid or unavailable storage, and synchronization of the native window color. Use the real provider with only device and persistence boundaries faked.
- [x] 2.2 Add routed manager tests for opening, selecting, and dismissing the drawer, focus and accessible state, insets, reduced motion, and blocked access during session restoration. Update the existing sign-out integration tests to open the menu and account disclosure and preserve the deadline, local deletion failures, retries, single activation, offline recovery, and newer-session protection.
- [x] 2.3 Run the narrowest affected Jest tests through `@test/render` for new and changed assertions. Capture failures caused by the missing behavior and present them before asking to proceed to Green.

## 3. Green

- [x] 3.1 After explicit Green confirmation, implement root appearance resolution, native window synchronization, and validated preference storage with the existing native and web boundaries.
- [x] 3.2 Compose the authenticated header, drawer, and account disclosure with the approved shell tokens. Integrate available destinations and the existing sign-out action; retain the existing route stack and session boundaries.
- [x] 3.3 Rerun the focused tests and capture the passing output before asking to proceed to Refactor.

## 4. Refactor

- [x] 4.1 After explicit Refactor confirmation, review shared boundaries, stable styles, accessible focus, and inset ownership and simplify only code justified by the passing tests.
- [x] 4.2 Rerun the focused tests and capture the passing output.

## 5. Consolidation

- [x] 5.1 Run `pnpm format:check`, `pnpm verify`, and `pnpm test:coverage`. Run `pnpm build` and `pnpm run doctor` for changed routing composition under the delivery verification rules. Save the command output and run strict validation of the change.
- [ ] 5.2 Review the authenticated presentation with `citi-distrilux-design` in light and dark on Android and web at 390 × 844 and an alternate phone size. Verify keyboard and Back dismissal, safe areas, focus, and reduced motion. Present before/after and prototype comparisons or explicit gaps in visual evidence.
- [x] 5.3 Record the change summary and the appearance preference ADR after verification. Present results and stop for the delivery checkpoint.

## Red evidence

```powershell
pnpm test test/__tests__/manager-presentation.test.tsx test/__tests__/manager-sign-out.test.tsx --runInBand --testTimeout=30000 -t 'paints the native window with the saved appearance|identifies the active destination|offers one sign-out action|protects the menu during offline recovery'
```

```text
Test Suites: 2 failed, 2 total
Tests:       3 failed, 46 skipped, 1 passed, 50 total
Snapshots:   0 total
```

- The route does not expose Abrir menu.
- Sair is still visible before opening the account disclosure.
- A cold start with Escuro saved paints the native window white (#FFFFFF), where the test expects the dark surface (#06080C).
- Offline recovery with a valid saved reading still hides the manager menu and sign-out.
- The existing theme provider tests passed (four tests).

Green requires explicit confirmation.

## Green evidence

```powershell
pnpm test test/__tests__/manager-presentation.test.tsx test/__tests__/manager-sign-out.test.tsx src/providers/__tests__ src/features/manager-home/__tests__ src/features/auth/__tests__ test/__tests__/manager-session.test.tsx --runInBand --testTimeout=30000
```

```text
Test Suites: 23 passed, 23 total
Tests:       295 passed, 295 total
Snapshots:   0 total
```

Typecheck and targeted lint passed. Jest warned about the test's synthetic requestClose event bubbling and delayed exit. Device and browser appearance, modal focus, system Back, and comparison captures are pending the delivery verification.

Combined results and pending device and prototype comparisons are in the [delivery report](../../../docs/changes/manager-mobile-redesign.md).

## 6. Shared board presentation

- [x] 6.1 Red: header mark, account mark, and opening in a browser.
- [x] 6.2 Green, after explicit confirmation.
- [x] 6.3 Refactor, after explicit confirmation.
- [ ] 6.4 Review header, background and notices against the boards in both appearances.

### Shared board presentation: Red evidence

```powershell
pnpm test test/__tests__/manager-presentation.test.tsx test/__tests__/visual-identity-tokens.test.ts --runInBand --testTimeout=90000 -t 'shared board presentation|color scheme in a browser'
```

```text
Test Suites: 2 failed, 2 total
Tests:       8 failed, 18 skipped, 1 passed, 27 total
```

Seven header assertions fail because neither “Simulação” nor the account mark exists, and the browser setting is undefined. The overview guard passes. Run through the local Jest binary with the same arguments.

### Shared board presentation: Green evidence

```text
Test Suites: 51 passed, 51 total
Tests:       590 passed, 590 total
Tooling:     29 passed
OpenSpec:    10 passed
```

Typecheck, lint, format and the skills check passed, run through the local binaries. Three existing assertions about the page color now read it from the shared backdrop (`page-background`) instead of the scroll container, which became transparent. The drawer veil now uses `StyleSheet.absoluteFill`, since `absoluteFillObject` failed the typecheck. A browser run at 390 x 844 opened without the appearance error and followed the emulated device scheme. Android is not verified.

Refactor: the backdrop reads its tokens directly, with no behavior change. Full Jest suite, typecheck, lint and format stayed green.
