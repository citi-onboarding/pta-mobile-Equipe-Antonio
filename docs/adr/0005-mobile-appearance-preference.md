---
title: ADR-0005
status: proposed
date: 2026-12-08
owners: []
tags: [mobile, appearance, accessibility]
supersedes: null
superseded_by: null
---

# 0005: Persist the mobile appearance preference

## Context

ADR-0003 established module-level theme variables for consistency and stable NativeWind styles. The redesigned manager menu offers Sistema, Claro, and Escuro. The setting applies to both sign-in and authenticated content and has to survive sign-out and relaunch on a device or browser.

## Decision

Resolve the effective appearance in the root theme provider and continue sharing the module-level variables defined in ADR-0003. Persist only system, light, or dark under a dedicated key in SecureStore on native and local storage on web. Apply a new selection immediately and serialize persistence. A missing, unreadable, or unknown value falls back to the system. A failed write leaves the current selection usable for the rest of the run. No theme value enters the API or session and offline storage.

## Consequences

### Positive

- One selection controls NativeWind, SVG graphics, and the native window.
- A manager can keep the same appearance through sign-out and later use.
- The setting remains independent of credentials and cached portal readings.

### Negative

- The app must handle unavailable storage and delayed writes at startup or during rapid selections.
- The preference is local to an installation or browser and does not follow the portal account.

## Alternatives considered

### Follow only the system

This has no stored preference and preserves ADR-0003 as implemented before the redesign. It does not provide the manual choices requested for the manager menu.

### Bind appearance to the portal account

This would require an API contract and would be unavailable before sign-in or when the API cannot be reached. The appearance is an installation preference.

## References

- [ADR-0003](0003-mobile-theme-variables.md)
- [Mobile visual identity OpenSpec](../../openspec/changes/mobile-visual-identity/design.md)
- [Mobile visual identity change](../changes/mobile-visual-identity.md)
