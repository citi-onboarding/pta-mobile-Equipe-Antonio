## 1. SDD

- [x] 1.1 Verify the PR #5 merge, set the approved prompt's base to `91a6076`, and read the merged auth, route, provider, and active specification files.
- [x] 1.2 Define the `visual-identity` scenarios and document the theme, brand, and startup decisions.
- [x] 1.3 Install `@expo-google-fonts/saira` with `pnpm exec expo install @expo-google-fonts/saira -- --save-exact` and verify the exact manifest and lockfile entries.

## 2. Red, Green, and Refactor for the v2 palette (T01, T02)

- [x] 2.1 Red: Write and run the tests for palette symmetry, hex values, fixed brand constants, and generated Tailwind utilities. Keep the check for legacy key removal for the final cycle.
- [x] 2.2 Green: Add the v2 palette alongside v1. Merge the temporary brand keys and generate v2 Tailwind colors from the light palette. Rerun the focused tests.
- [x] 2.3 Refactor: Review the utility mapping and rerun the same tests.

## 3. Red, Green, and Refactor for device appearance (T03, T04)

- [x] 3.1 Red: Write and run tests for the identity of the theme styles, light and dark selection, and both utility and direct color resolution.
- [x] 3.2 Green: Add the module-level theme variables, `ThemeProvider`, `useTokens`, and the themed render helper. Rerun the focused tests.
- [x] 3.3 Refactor: Review effective-scheme propagation and rerun the same tests.

## 4. Red, Green, and Refactor for startup (T09, T16)

- [x] 4.1 Red: Write and run tests for all six font weights, pending and error states, single splash dismissal, and changing native window background.
- [x] 4.2 Green: Update `AppProviders` to use the brand fonts and theme while preserving `SessionProvider` composition. Rerun the focused tests.
- [x] 4.3 Refactor: Review the startup effects and rerun the same tests.

## 5. Red, Green, and Refactor for buttons (T05, T08)

- [x] 5.1 Red: Extend the existing button tests with resting and pressed contrast, border contrast, reduced motion, and enabled/disabled/loading press assertions. Run the focused tests with Reanimated's Jest setup.
- [x] 5.2 Green: Apply the brand variants, scheme-aware spinner, and press feedback. Keep the legacy contrast lookup while churn still uses v1. Rerun the focused tests.
- [x] 5.3 Refactor: Review press state and subscription cleanup and rerun the same tests.

## 6. Red, Green, and Refactor for status chips (T06)

- [x] 6.1 Red: Write and run tests for all three accessible labeled status tones, distinctive shapes, and contrast in both appearances.
- [x] 6.2 Green: Add the shared status chip and caution icon export. Rerun the focused tests.
- [x] 6.3 Refactor: Review icon and chip reuse and rerun the same tests.

## 7. Red, Green, and Refactor for the logo (T10)

- [x] 7.1 Red: Write and run tests for the artwork, accessible image names, theme fills, and the widths around the two size boundaries.
- [x] 7.2 Green: Add the shared logo using the DistriLux paths and apply the size and clear-space rules. Rerun the focused tests.
- [x] 7.3 Refactor: Review logo sizing and rerun the same tests.

## 8. Red, Green, and Refactor for feature presentation (T07, T11, T12, T15)

- [x] 8.1 Red: Write and run tests for churn tones, logo placement, v2 page/card/title styles, and sign-in input borders. Retain the spoken row, long-text, tabular-figure, navigation, and session assertions.
- [x] 8.2 Green: Share card styles, migrate overview, churn, sign-in and session feedback to v2, and remove the temporary legacy lookup once its last caller migrates. Keep auth changes within the approved boundary. Rerun the focused tests.
- [x] 8.3 Refactor: Review shared style use and rerun the same tests and the unchanged auth behavior assertions.

## 9. Red, Green, and Refactor for native assets (T13)

- [x] 9.1 Red: Write and run checks for Expo palette values, full-lockup size, file paths, and opaque RGB icon encoding.
- [x] 9.2 Green: Export and inspect the icon, adaptive foreground, light and dark splash art, and favicon. Update `app.json` and rerun the asset tests.
- [x] 9.3 Refactor: Review asset regeneration commands, check the adaptive safe zone, and rerun the same tests.

## 10. Red, Green, and Refactor for retiring v1 (T01, T14)

- [x] 10.1 Red: Complete the palette contract test and run guards for old classes, `dark:` utilities, and literal colors in shared components, providers, and styles.
- [x] 10.2 Green: Remove legacy token keys and utilities, update the guard fixture, and replace the transitional `AGENTS.md` paragraph. Rerun the guards and existing feature color tests.
- [x] 10.3 Refactor: Review the final token exports and rerun the same tests.

## 11. Consolidation

- [x] 11.1 Run format check, typecheck, lint, serial Jest and coverage, tooling tests, strict OpenSpec validation, skills check, Expo doctor, and the all-platform Expo export. Capture the real output and confirm doctor reports only the accepted baseline mismatch.
- [x] 11.2 Review home, churn, sign-in, and session feedback with `citi-distrilux-design` in light and dark on web and Android at two sizes. Capture screenshots and record any unverified combinations and stack-transition observations. Android and iOS are recorded as `Não verificado` because no device or emulator is available.
- [x] 11.3 Write and index the change summary and ADR 0003. Record asset commands, rounded values, validation evidence, and deferred work.
- [x] 11.4 Obtain a passing Gate 2 review against the committed change and post-merge base. Confirm the intentional `S1-I01` task ID when the gate requests it.
- [x] 11.5 Prepare and open the PR to `develop` with both gate verdicts, test evidence, visual evidence, and the new native build declaration. Request review from the builder named by the user.
