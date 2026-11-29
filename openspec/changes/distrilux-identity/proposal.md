## Why

The sales manager uses the DistriLux portal and mobile app in the same workflow. A shared visual identity makes the app recognizable and gives future mobile work a consistent starting point for light and dark appearance.

## What Changes

- Apply the DistriLux v2 palette, typography, and cards to the manager overview, customer churn list, sign-in, and session feedback. Follow the device appearance while the app is open.
- Use Saira for headings and control labels, Barlow for body text and figures, and the shared DistriLux logo on the overview and at sign-in.
- Apply the brand button variants and honor the device's reduced-motion preference. Pair churn and overview status colors with a visible label and a recognizable icon.
- Ship the DistriLux app icon, Android adaptive icon, web favicon, and light and dark splash assets. Keep startup available if font loading fails.
- **BREAKING** for template consumers: replace the legacy palette keys and utilities with the DistriLux v2 token contract.
- Keep the animated login scene, logo ignition, energy pulse, CITi co-brand, and a manual theme selector outside this change. Route styling, Expo version maintenance, Tailwind, TypeScript, ESLint, and upstream brand skill maintenance are also outside scope.

## Capabilities

### New Capabilities

- `visual-identity` provides a consistent DistriLux appearance, legible controls, recognizable statuses and branding, and a usable startup in both device appearances.

### Modified Capabilities

None. This change preserves the existing manager overview, churn risk, and authentication contracts.

## Impact

- Mobile assets, Expo configuration, font dependencies, Tailwind utilities, shared UI and providers, and the visual presentation of the manager features change. **Requires a new native build (app.json, icon, splash, new font package).**
- Existing navigation, deep links, API contracts, environment, permissions, security, privacy, session behavior, and business rules remain as specified. Within the auth feature, changes are limited to styles, the shared brand logo, and the shared card.
- Accessibility coverage includes contrast in both appearances, status labels and shapes, logo names, large text, and reduced motion. Existing control labels and feedback announcements remain part of the regression suite.
- Record the shared theme contract in ADR 0003 and describe verification and asset regeneration in the change summary. Update the visual identity paragraph in `AGENTS.md`.
