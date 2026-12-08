## Why

The manager app needs a shared DistriLux presentation before its individual views can adopt the new boards. A common authenticated header, navigation, and appearance control give managers a consistent way to move between existing capabilities and leave their session.

## What Changes

- Introduce a responsive authenticated header and drawer based on the mobile boards and the web S2-27 approach to shared controls and motion.
- Offer Sistema, Claro, and Escuro in the drawer and retain the chosen appearance on the current installation or browser.
- Move the manager's single Sair action into the drawer's account area. Keep access gates and the existing sign-out contract, including local cleanup and the revocation deadline.
- Establish the approved stage, typography, and drawer treatments for the existing overview and risk views. Keep board-only destinations, sign-in artwork, overview body, and the revised risk list and new business views for their later deliveries.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `visual-identity`: user-selectable appearance, shared authenticated presentation, and accessible navigation.
- `auth`: discoverable sign-out through the drawer while preserving the existing session and offline rules.

## Impact

- Affects the manager layout and providers, shared UI and theme tokens, and a local appearance preference. Existing links and their access checks still work. Menu destinations are added as their capabilities become available.
- API, backend, environment variables, session protocol, business data, and offline figure storage are outside scope. The appearance preference contains only a device display choice.
- Supports keyboard and screen-reader navigation, safe areas, touch targets, and reduced motion on Android, iOS, and web. Local visual verification covers Android and web.
- Requires no new package, permission, config plugin, native configuration, or native build. Record the shared preference decision and its verification in the repository documentation.
