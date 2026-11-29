---
change_id: distrilux-identity
date: 2026-11-29
status: in-progress
owners: []
tags: [mobile, visual-identity]
related_adrs: [ADR-0003]
openspec_change: openspec/changes/distrilux-identity/
---

# Move the manager app to the DistriLux v2 identity

## Objective

Give the sales manager the same recognizable DistriLux identity as the portal and establish reusable visual tokens and components for future mobile screens.

## Change made

- Replaced the legacy palette with matching light and dark v2 roles, three fixed brand colors, the approved radii, and Saira and Barlow font families. Tailwind now exposes theme roles through CSS variables; `ThemeProvider` follows device appearance and accepts a code-level scheme override.
- Loaded all six required font weights before hiding the splash, with system fallback when font loading fails. The native window background follows the active page surface.
- Added shared brand buttons with optional press motion, status chips with shape and text, card styling, and a size-aware DistriLux logo. Applied them to manager home, churn risk, sign-in, and session feedback.
- Replaced the app icon, adaptive icon foreground, favicon, and light and dark splash art. The app icon is opaque; the adaptive mark fits Android's central safe zone.
- Extended automated guards to cover removed palette utilities, `dark:` color utilities, and literal colors in shared components, providers, and styles. Updated the visual identity rule in `AGENTS.md`.

## Resulting behavior

- Home, churn risk, sign-in, and session feedback use DistriLux colors and typography in both device appearances.
- Theme variables remain stable across renders; changing the device appearance updates utility colors, SVG colors, and the native window background.
- Buttons preserve their existing activation and accessibility behavior while gaining contrast-checked variants and reduced-motion-aware press feedback.
- Statuses use distinct icons, semantic colors, and visible labels. Churn row announcements and sample data remain unchanged.
- The shared logo presents the approved size-appropriate lockup on home and sign-in.
- Failed font loading no longer leaves the app on the launch splash.
- Platform installation and launch screens display the new DistriLux artwork and require a new native build.

## Impact

- **Native build required:** `app.json`, native image assets, and the exact `@expo-google-fonts/saira` dependency changed. The Expo export completed for Android, iOS, and web.
- Navigation, deep links, API contracts, environment variables, permissions, session and sign-in behavior, business rules, copy, and accessible names remain unchanged. Auth component changes are visual only.
- Web was reviewed at 360 and 412 px in light and dark, using synthetic local responses to display authenticated sample screens and session feedback. Android was not visually verified because `adb` is unavailable. iOS was not visually verified.
- The new screenshots are in [`screenshots/distrilux-identity/`](screenshots/distrilux-identity/).

| Screen                   | Light                                                              | Dark                                                              |
| ------------------------ | ------------------------------------------------------------------ | ----------------------------------------------------------------- |
| Sign-in, 360 px          | [PNG](screenshots/distrilux-identity/s1-i01-login-light-360.png)   | [PNG](screenshots/distrilux-identity/s1-i01-login-dark-360.png)   |
| Sign-in, 412 px          | [PNG](screenshots/distrilux-identity/s1-i01-login-light-412.png)   | [PNG](screenshots/distrilux-identity/s1-i01-login-dark-412.png)   |
| Home, 360 px             | [PNG](screenshots/distrilux-identity/s1-i01-home-light-360.png)    | [PNG](screenshots/distrilux-identity/s1-i01-home-dark-360.png)    |
| Home, 412 px             | [PNG](screenshots/distrilux-identity/s1-i01-home-light-412.png)    | [PNG](screenshots/distrilux-identity/s1-i01-home-dark-412.png)    |
| Churn risk, 360 px       | [PNG](screenshots/distrilux-identity/s1-i01-churn-light-360.png)   | [PNG](screenshots/distrilux-identity/s1-i01-churn-dark-360.png)   |
| Churn risk, 412 px       | [PNG](screenshots/distrilux-identity/s1-i01-churn-light-412.png)   | [PNG](screenshots/distrilux-identity/s1-i01-churn-dark-412.png)   |
| Session feedback, 360 px | [PNG](screenshots/distrilux-identity/s1-i01-session-light-360.png) | [PNG](screenshots/distrilux-identity/s1-i01-session-dark-360.png) |
| Session feedback, 412 px | [PNG](screenshots/distrilux-identity/s1-i01-session-light-412.png) | [PNG](screenshots/distrilux-identity/s1-i01-session-dark-412.png) |

- Future work: the animated login scene, logo ignition, energy pulse, CITi co-brand lockup, and a manual theme selector. The existing Expo version mismatch remains a separate dependency task.

## Validations executed

- `pnpm format:check` — passed; Prettier reported all matched files formatted.
- `pnpm typecheck` — passed; `tsc --noEmit` reported no errors.
- `pnpm lint` — passed; ESLint reported no warnings or errors.
- `NODE_OPTIONS=--max-old-space-size=3072 node_modules/.bin/jest -i` — passed; 33 suites and 339 tests. Jest printed its existing open-handle warning after exiting successfully.
- `pnpm test:tooling` — passed on the permitted subprocess rerun; 29 tests across 8 suites. The first sandboxed invocation could not spawn `git` (`EPERM`).
- `pnpm spec:validate` — passed; 4 changes validated, 0 failed.
- `pnpm skills:check` — passed; 17 skills mirrored, 6 OpenSpec skills present in both targets, and skills discoverable by both agents.
- `NODE_OPTIONS=--max-old-space-size=3072 node_modules/.bin/jest -i --coverage` — passed; 33 suites and 339 tests. Coverage: 96.21% statements, 92.46% branches, 93.60% functions, and 97.81% lines. Jest printed its existing open-handle warning after exiting successfully.
- `pnpm run doctor` — 20/21 checks passed. The only failure is the accepted baseline mismatch: Expo expected `~57.0.34`, installed `57.0.33`.
- `pnpm build` — passed; Android, iOS, and web bundles were exported, with 7 static routes.
- Manual web review — home, churn risk, sign-in, and session feedback were captured in both appearances at 360 and 412 px. The signed-in screens used synthetic API responses served locally; no external API was called.
- Focused final token and source guard command: `NODE_OPTIONS=--max-old-space-size=3072 node_modules/.bin/jest -i test/__tests__/visual-identity-tokens.test.ts test/__tests__/visual-identity-source-guard.test.ts test/__tests__/literal-colors.test.ts src/features/churn-risk/__tests__/no-literal-colors.test.ts src/features/manager-home/__tests__/no-literal-colors.test.ts src/features/churn-risk/__tests__/churn-risk-screen.test.tsx src/shared/components/__tests__/button.test.tsx` — passed; 7 suites and 94 tests.

## Related artifacts

- Proposal: [openspec/changes/distrilux-identity/proposal.md](../../openspec/changes/distrilux-identity/proposal.md)
- Specification: [openspec/changes/distrilux-identity/specs/visual-identity/spec.md](../../openspec/changes/distrilux-identity/specs/visual-identity/spec.md)
- Design: [openspec/changes/distrilux-identity/design.md](../../openspec/changes/distrilux-identity/design.md)
- Tasks: [openspec/changes/distrilux-identity/tasks.md](../../openspec/changes/distrilux-identity/tasks.md)
- ADR: [ADR-0003](../adr/0003-mobile-theme-variables.md)
- Main OpenSpec capability specification: Not applicable; this change adds a capability specification and has not been archived or synced.

## Usage

Use `ThemeProvider` in the application provider tree. Components read theme values from `useTokens()` or use the corresponding Tailwind utilities. A scheme override is available to code and tests; there is no user-facing theme selector.

## Implementation notes

Regenerate the launch and installation images from the vendored mobile skill assets with these commands, run from the repository root:

```bash
source_assets=.agents/skills/citi-distrilux-design/assets
rsvg-convert -w 1024 -h 1024 -b '#0A4FD6' "$source_assets/distrilux-app-icon.svg" | magick - -alpha off PNG24:assets/images/icon.png
rsvg-convert -w 1024 -h 1024 --stylesheet <(printf '%s\n' '#dl-fundo{display:none}') "$source_assets/distrilux-app-icon.svg" -o assets/images/adaptive-icon.png
rsvg-convert -w 600 "$source_assets/distrilux-logo.svg" -o assets/images/splash-icon.png
rsvg-convert -w 600 "$source_assets/distrilux-logo-escuro.svg" -o assets/images/splash-icon-dark.png
rsvg-convert -w 48 -h 48 "$source_assets/distrilux-favicon.svg" -o assets/images/favicon.png
```

The 1024 px icon has no alpha channel. The adaptive foreground bounds are `564x616+230+204`, inside the center 66 percent. The splash assets render at 600 px for an `imageWidth` of 200. The approved `line-forte` control border and the 26 px minimum chip height follow the identity and text-scaling requirements. The OpenSpec design records the other implementation choices.
