---
change_id: mobile-visual-identity
date: 2026-12-08
status: in-progress
owners: []
tags: [mobile, navigation, appearance]
related_adrs: [ADR-0005]
openspec_change: openspec/changes/mobile-visual-identity/
---

# Mobile manager appearance and navigation

## Objective

Give the manager area a shared header, drawer and appearance selector based on the mobile boards and the web S2-27 approach.

## Change made

The authenticated layout now uses one header and a modal drawer. The manager chooses appearance in the drawer and signs out from the expandable account section. The root resolves the persisted choice and uses it for the native window and themed content. The decoration is isolated from the focusable drawer controls.

## Resulting behavior

- Protected destinations remain behind the existing session check.
- The selected theme stays active through sign-out and across launches when storage is available.
- Sign-out retains the existing revocation deadline, storage cleanup and retry behavior.

## Impact

The change is JavaScript-only and uses existing Expo modules. It adds one local appearance key and no API contract, environment variable, native permission, dependency, or migration.

## Validations executed

See the [combined verification](manager-mobile-redesign.md#validations-executed) and [Red and Green evidence](../../openspec/changes/mobile-visual-identity/tasks.md).

## Related artifacts

- [Proposal](../../openspec/changes/mobile-visual-identity/proposal.md)
- [Design](../../openspec/changes/mobile-visual-identity/design.md)
- [ADR-0005](../adr/0005-mobile-appearance-preference.md)

## Usage

Open Abrir menu as a confirmed manager and choose Sistema, Claro, or Escuro. Expand Gerência to sign out.

## Implementation notes

The drawer uses the account role label. The source boards depict an example manager name and counters.
