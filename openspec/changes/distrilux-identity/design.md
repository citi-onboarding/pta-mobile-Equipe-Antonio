## Context

S1-I01 starts from mobile `develop` at `91a6076`, which includes the manager login from PR #5. The current Tailwind utilities read the flat English v1 palette and the root loads only Barlow. ADR 0001 deferred the token migration. The client approved the v2 identity in [manager-home's design](../manager-home/design.md#open-questions). Record that approval and the new cross-feature token contract in ADR 0003.

## Goals / Non-Goals

- Define one palette for utilities and native property values across home, churn, sign-in, and session feedback.
- Preserve existing route and session composition, data and failure handling, copy, spoken names, tabular figures, and auth announcements. Auth feature edits are limited to class names, the shared `Logo`, and the shared `Card`. The change requires a scope review if another auth edit becomes necessary.
- Leave animation for the login scene and logo, the energy pulse, CITi co-branding, a manual theme selector, and any Expo version update for separate changes. Leave all files under `src/app/` and the vendored skill unchanged.

## Decisions

### Palette and theme propagation

Use the mobile repository's vendored `citi-distrilux-design` tokens and references. `src/styles/tokens.json` defines matching `light` and `dark` roles: `surface`, `surfaceAlt`, `surfaceRaised`, `ink`, `inkMuted`, `line`, `lineForte`, `azul`, `azulHover`, `onAzul`, `energia`, `prata`, `prataForte`, `ok`, `okBg`, `warn`, `warnBg`, `bad`, and `badBg`. The fixed `brand` group holds `marcaAzul`, `palco`, and `citi`. The scope uses neither the illustration palette nor a halo. The radii are `sm` 6 px, `md` 10 px, `lg` 16 px, and `full` 9999 px. Keep the existing raw token exports for direct values.

Tailwind generates kebab-case CSS variable utilities from the light keys and passes through the fixed colors. `src/styles/theme.ts` builds the two NativeWind `vars()` objects once at module load. `ThemeProvider` supplies the effective appearance to its root and reuses those objects across renders. The device appearance is the default. Its optional `scheme` prop is the code-level override and the test entry point. `useTokens()` in `src/styles/tokens.ts` uses the same effective scheme for SVGs, indicators, and the native window, with NativeWind's appearance as the default outside the provider. This keeps a provider override consistent across utility styles and direct native colors. The render helper mounts `ThemeProvider` with an optional scheme. The theme's identity test uses plain RNTL rendering and compares the root style by reference.

Module-level variables avoid repeated style allocation and the NativeWind render loop observed in Expo Go. A `dark:` class on every variant would duplicate the theme choice at every call site. `surface` is the page background, `surface-raised` is the card background, and `surface-alt` is used for pressed surfaces. This follows the documented surface roles in the brand tokens where the platform guide's legacy mapping uses `surface-alt` for pages. The previous button fills `brand.dark` and `brand.pressed` migrate to `azul` and `azul-hover`.

### Startup and typography

Install Saira via Expo at an exact version and load Saira 600, 700, and 800 and Barlow 400, 500, and 600 in one `useFonts` call. The Barlow `sans`, `medium`, and `semibold` families support content and values. The Saira `display`, `display-semibold`, and `display-extrabold` families support headings and labels. Saira 500 has no mobile style in this change and Barlow 300 is retired. Apply titles at 24/30, button labels at 16/20, field and card labels at 13/16, body at 16/24, and notes at 14/20. Preserve the tabular figures for money, counts, and calculation dates.

Set the native window to `surface` and update it when the device scheme changes. Keep the existing `SessionProvider` nesting under `SafeAreaProvider` and delay content until fonts settle. Hide the splash once on load or failure. A failed font load uses platform fallback for the missing weights so the manager can still sign in. Use a shared font-loading mock with per-test return overrides.

### Shared controls and surfaces

`Button` keeps its props, minimum height, labels, and loading/disabled accessibility states. Primary uses `azul`, `azul-hover`, and `on-azul`. Secondary uses a transparent fill, `ink`, `line-forte`, and a pressed `surface-alt`. Ghost uses a transparent fill and `azul`. Use `line-forte` for the secondary border and login fields because `line` is decorative and the control boundary must reach 3:1. Use `onAzul` for the primary spinner and `azul` for other button variants and the list spinner.

Use Reanimated for 0.96 scale over 150 ms. Suppress scale feedback while disabled, loading, or when reduced motion is enabled. Initialize from `AccessibilityInfo.isReduceMotionEnabled()` and subscribe to `reduceMotionChanged`. Verify the animated style through Reanimated's Jest setup and fake timers. Keep activation on the existing press event.

`StatusChip` owns the `ok`/`ok-bg`, `warn`/`warn-bg`, and `bad`/`bad-bg` pairs and a circle with a check, circle with an exclamation mark, and triangle with an exclamation mark, respectively. A 26 px minimum height allows the label to grow at larger text sizes. The icon is decorative for assistive technology and is shared with warning notices via `StatusIcon`. Churn keeps the `Alto` and `Médio` labels and its existing spoken row sentence. Use `warn` and the caution icon for sample notices and use `warn-bg` behind offline and read-error notices. Within the approved auth edit boundary, sign-in errors retain their existing text alert with `bad` (see the proposal).

Use a shared `Card` class constant for the manager indicator, churn row, and auth panel. Its classes are `rounded-lg border border-line bg-surface-raised p-6`. Pressable cards use `active:bg-surface-alt`. A class constant lets the existing containers keep their layout and accessibility roles. Shared components are exported through the shared barrel and stay independent of features (R2–R4). All values resolve through tokens (R6), and feature tests remain in place (R7).

### Logo and native artwork

Copy the `distrilux` object from the approved `logo-paths.json` into `src/styles/brand/logo-paths.json`. `Logo` renders that artwork using `react-native-svg` with `azul` for the mark and LUX, `ink` for DISTRI, and `prataForte` for the speed lines and tagline. Scale the original clear space of 24 horizontal and 16 vertical units at the 291 px reference width. Select the full lockup for tagline requests at 120 px or wider, the tagline-free wordmark at 64 px or wider in other cases, and the symbol below 64 px. Use `DistriLux, materiais elétricos` as the image label for the full lockup and `DistriLux` for the other two. Place the tagline-free logo on home and the full lockup at sign-in.

Export the native and web images from the vendored SVGs. The 1024 px app icon is full-bleed and opaque so iOS has no transparent corners to fill. The adaptive foreground holds the white D inside Android's central 66 percent safe zone over fixed `marcaAzul`. Generate both splash logos at 600 px for a configured display width of 200. Use `surface` in light and `palco` in dark. Use the 48 px favicon on web. `app.json` is static, so tests compare the declared backgrounds to the source tokens and check asset presence and the icon's PNG format. No permissions or new config plugins are introduced. A new native build is required for the Expo config and artwork.

## Risks / Trade-offs

- Shared token names change for template consumers. Stage both palettes during implementation, preserve existing readers until they migrate, and remove the v1 keys and test fallback in the final cycle.
- A native navigation transition may expose the stack background around a dark scene. The screens paint their own `surface`. Check manually and record any stack or status-bar issue for follow-up within the route constraint (R1).
- Preserve long-text wrapping and measure contrast in light and dark against resting and pressed fills, page and card surfaces, and each status background. Extend the color guard to shared code, providers, and styles. Verify that the auth and other feature suites still exercise their established behavior.
- The existing Expo version mismatch in doctor is accepted for this task. Investigate any additional failure. Run Jest serially to avoid the local memory failure.

## Migration Plan

Introduce the v2 token groups and migrate theme selection, typography, controls, logos, and feature styling before retiring the v1 contract. Export and inspect the assets, run the required gates, and package the change in a new native build. Rollback is a revert and native rebuild with the previous asset and configuration set. There is no data migration.
