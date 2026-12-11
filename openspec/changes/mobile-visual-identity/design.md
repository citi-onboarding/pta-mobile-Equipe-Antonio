## Context

The approved mobile boards use one manager header and drawer. The current Expo Router layout wraps authenticated content with SignOutBar, which owns the bottom inset and exposes the existing session action. ThemeProvider follows system appearance. Web S2-27 reused shared controls and moved the animated treatment to decorative edges after verifying contrast, pointer targets, and restored scroll.

- Mobile base: `c7b153343989f393405089ad321f44d276e50829` (develop, S2-30).
- Board source: `Main.dc.html` and `App-Risco.dc.html` from prototype `1796680915-b8c6`. The rendered online board requires authentication. Its 390 × 844 dimensions are a comparison target.
- Web reference: S2-27, commit `1a6eb9543003b1d88b651e9f8c12e95ccc1fb1cc`, and the [accepted web identity ADR](https://github.com/citi-onboarding/pta-web_Equipe_Antonio/pull/40).

## Goals / Non-Goals

**Goals:** Establish the shared appearance and authenticated navigation through the existing mobile entry points, and use a single theme for NativeWind, SVG, and the native window.

**Non-Goals:** Change business screens' data hooks or layouts beyond their integration with the shared presentation. Login artwork and unavailable menu destinations belong to later changes.

## Decisions

1. Keep the Expo Router stack and its protected branches. Compose the drawer with the existing stack at the authenticated boundary; keep auth state and sign-out in the existing provider and feature. Reuse Logo, Button, and StatusChip and existing theme roles. Allow Painel and Clientes em risco through the drawer in this delivery. Keep existing links and risk back behavior. The account disclosure uses “Gerência” and a role icon, since the mobile session does not expose a display name. Prototype-only destinations, “Fernanda”, and sample counters do not appear in this delivery. Duplicating menus inside features would create inconsistent access and focus behavior.
2. Move bottom and top safe-area ownership explicitly. Leave one inset owner at each boundary and keep the stack mounted as the drawer opens and closes. Support its close control, backdrop, Escape on web, and Android Back. Keep interactive targets at least 48 dp on native, even when a visual icon is 40 dp or the sample's account action is 30 px high. Use the installed React Native accessibility APIs and web focus management as applicable. Test reduced motion with visible and operable final states.
3. Store only the appearance choice under a dedicated key, using existing SecureStore on Android/iOS and browser local storage on web. Resolve the preference in the root theme provider above theme consumers, including SystemUI. Reuse stable module-level variables. Apply the latest selection immediately, with validated reads and serialized writes so fast changes cannot revive an older choice on the next launch. Missing or invalid data follows the operating system. Storage failure keeps the current selection usable for the run. A shared root preference keeps protected and sign-in views coherent after sign-out. Device appearance remains the default.
4. Bring over the web S2-27 use of stable touch targets and focus. Use React Native and NativeWind for layout, SVG gradients/masks for decorative artwork, and the installed Reanimated for short transitions. Keep interactive elements outside decorative graphics. Compare shadows and SVG effects across Android and web before accepting visual matches. An additional animation, icon, or gradient package would duplicate installed capabilities.
5. Record an ADR during consolidation for the cross-feature persistent appearance and its platform storage. Keep existing session storage keys and flows intact. No native configuration, new package, or device permission is required.

### Token approval for this delivery

Use existing semantic ink, line-forte, accent, status, default surface and brand values. Keep Saira 600/700/800 and Barlow 400/500/600. Introduce the following additions only after approval. Color pairs are dark / light. Color/opacity values can be represented by references to existing roles and tokenized alpha values when they match.

| Treatment                               | Board value and proposed usage                                                                                                                                                                                                                                                                                                                                        |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shell-specific clear surface and border | Drawer and header use surface-raised `#151B25 / #FFFFFF` and line `#2A3340 / #D8E0EC`. Add shell roles to preserve other consumers of the existing raised surface and line.                                                                                                                                                                                           |
| Drawer veil and shadow                  | Effective menu veil `rgba(2,6,14,.60)` in both themes. Drawer shadow `18px 0 44px rgba(0,0,0,.40)`. The generic sheet veil belongs to a later delivery.                                                                                                                                                                                                               |
| Drawer selection and pointer hover      | Accent channels `125,181,255 / 10,79,214` with 14% selected and 8% hover opacity. Selected inset edge uses the existing accent and a 3 px thickness.                                                                                                                                                                                                                  |
| Shell artwork                           | Use existing palette values for the drawer and header circuit watermark where possible. Add dark-only circuit highlight `#9FC6FF`. Preserve circuit opacities 9/10/11/18/75/85% where used and drawer/top gleam stops `rgba(76,141,255,.20)`, `rgba(10,79,214,.10)`, and `rgba(76,141,255,.45)` where the matching board rules apply.                                 |
| Radii, type, and motion                 | Add 8 dp for menu rows and account action, 12 dp for the theme selector track, and 18 dp for the drawer's outer corners. Reuse existing 10 dp and pill radii. Record Saira menu title/theme label 12, menu row 15, account action 13, header avatar role 14, and the title tracking of 0.14 em. Drawer entrance 280 ms with cubic-bezier(.2,.8,.2,1) and veil 250 ms. |

Defer overview hero, grid, financial charts, login scene and non-shell textures to the relevant view deliveries. Compare the base against the board in both appearances and record any intentional differences, including limited navigation destinations, role-only account identity, and enlarged touch targets. If the rendered board is still inaccessible, obtain captures before claiming parity.

## Risks / Trade-offs

- Moving the footer can double or remove an inset. Exercise sign-out, direct risk links, and Back in the routed tree, and inspect both platform safe areas.
- Drawer focus and the selection change can conflict with re-rendering. Keep the stack mounted and verify focus restoration and visible selection in both themes.
- Persisting an appearance adds cross-feature local state. Limit it to the three valid choices and test errors and rapid changes separately from session storage.
- An offline restore with an unverified saved session may show aggregate figures. Keep its existing protected-content boundary above the new presentation and exercise the no-menu case after a cold start.

## Migration Plan

Ship via the normal JavaScript build using installed runtime capabilities. There is no required data migration. Existing installations without a valid appearance choice keep following the device. Rollback uses the previous JavaScript release, which ignores the separate appearance key.
