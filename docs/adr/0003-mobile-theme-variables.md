---
title: ADR-0003
status: accepted
date: 2026-11-29
owners: []
tags: [mobile, theme, visual-identity]
supersedes: null
superseded_by: null
---

# 0003: Resolve mobile appearance with module-level theme variables

## Context

The manager app needs light and dark DistriLux colors for both NativeWind styles and native values such as SVG strokes and the platform window background. Per-component dark variants would repeat the appearance decision throughout the UI and do not supply colors to native APIs. A persisted preference or UI selector is outside this change; the app follows the device appearance.

The theme contract is cross-cutting: future screens and shared components consume its token names, and the application provider must keep utility styles and direct color values on the same scheme. NativeWind `vars()` must also remain stable across renders to avoid repeatedly allocating styles.

## Decision

Define matching `light` and `dark` roles and a fixed `brand` group in `src/styles/tokens.json`. Convert each appearance's roles to kebab-case CSS custom properties once at module load in `src/styles/theme.ts`. `ThemeProvider` selects the device appearance by default and applies the corresponding prebuilt variables to its root. Its optional `scheme` prop is a code-level override for tests and explicit embedding.

`useTokens()` reads the same effective scheme for native values. Tailwind exposes appearance roles only through the variables and fixed brand colors directly from the token file. Components must not add `dark:` color variants or create `vars()` objects during render.

## Consequences

### Positive

- Utility classes and native values follow one appearance selection.
- Light and dark roles have a shared contract for future screens.
- Module-level variables remain referentially stable across provider renders.
- Tests can select either appearance without adding a user preference to the app.

### Negative

- New appearance roles require synchronized token, variable, and color-contrast coverage.
- Direct colors must use `useTokens()` and remain within the same provider context as the themed UI.
- The app does not provide a user-facing scheme override or persist a preference.

## Alternatives considered

### Component-level `dark:` utilities

This would repeat light and dark choices at each call site and would not provide the selected value to SVG or native window APIs. It was not selected.

### Persisted theme preference

A saved preference and selector would add product behavior and persistence beyond the approved requirement to follow device appearance. The code-level provider override supplies test and embedding needs without that behavior.

### Build theme variables during render

Calling `vars()` in a component or hook would allocate a new style on each render and risks a NativeWind render loop. The variables are built once at module load instead.

## References

- [OpenSpec proposal](../../openspec/changes/distrilux-identity/proposal.md)
- [OpenSpec design](../../openspec/changes/distrilux-identity/design.md)
- [OpenSpec visual identity specification](../../openspec/changes/distrilux-identity/specs/visual-identity/spec.md)
- [ADR-0001: Build interfaces through the design skill](0001-design-skill-for-interfaces.md)
- The brand approval is recorded in [manager-home design](../../openspec/changes/manager-home/design.md#open-questions).
