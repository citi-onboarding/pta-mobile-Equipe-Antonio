---
change_id: manager-mobile-redesign
date: 2026-12-08
status: in-progress
owners: []
tags: [mobile, manager, visual-design]
related_adrs: [ADR-0005]
openspec_change: openspec/changes/manager-mobile-redesign/
---

# Manager mobile redesign

## Objective

Adapt the eight mobile boards and bring the missing manager destinations into the app with clear boundaries around illustrative data.

## Change made

The app has branded sign-in, an expanded manager dashboard, a filterable risk preview with customer details, customer search, order tracking, document triage, and contract deadlines. The shared drawer connects the manager destinations.

## Resulting behavior

- Login, session expiry, role checks, sale and overdue readings, and offline fallback follow the existing contracts.
- Seller and state analysis and overdue details come from the existing validated portal responses and remain in memory. Only the existing authorized aggregates enter offline storage.
- The weekly example agenda, illustrative history, and new preview views carry an example notice. Demonstration actions perform no external write.

## Impact

The mobile app gains protected routes. There is no backend, API contract, dependency, or native permission change. The test configuration keeps the Node tooling suites separate from Jest on Windows as well as POSIX.

## Validations executed

| Command                                              | Observed result                                                                                                                                 |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`                                  | All matched files use Prettier code style.                                                                                                      |
| `pnpm test:coverage --runInBand --testTimeout=30000` | 51 suites and 581 tests passed. Statements 93.73%, branches 90.96%, functions 89.36%, lines 94.62%.                                             |
| `pnpm test:tooling`                                  | 29 passed after regenerating the ignored skill mirror.                                                                                          |
| `pnpm spec:validate`                                 | 10 changes validated.                                                                                                                           |
| `pnpm skills:check`                                  | 17 mirrored skills and six OpenSpec skills available in both targets.                                                                           |
| Focused Windows regression rerun                     | Five affected overview and customer-navigation tests passed.                                                                                    |
| `pnpm verify`                                        | 51 Jest suites, 581 Jest tests, 29 tooling tests, 10 strict OpenSpec checks and the skills check passed. Jest reported delayed worker teardown. |
| `pnpm build --max-workers 2`                         | Exported Android, iOS, and web bundles after the drawer layout correction.                                                                      |

The Expo export produced Android, iOS, and web bundles. Expo Doctor passed 19 of 20 checks. The remaining check reports patch-version mismatches for the base branch's expo, expo-router, and @expo/metro-runtime. The package manifest and lockfile are unchanged.

The web smoke test used local example API responses. All eight screens opened via the authenticated flow at 390 × 844. Theme switching, Escape, focus restoration and sign-out were exercised at 390 × 844 and 360 × 800. The final drawer measured 284 × 844 and 284 × 800 in the two viewports. The obscured page was excluded from accessibility and Escape restored focus to the opener. The Android environment had no connected device or configured virtual device. iOS runtime verification requires an Apple build environment.

## Related artifacts

- [Proposal](../../openspec/changes/manager-mobile-redesign/proposal.md)
- [Design](../../openspec/changes/manager-mobile-redesign/design.md)
- [Tasks](../../openspec/changes/manager-mobile-redesign/tasks.md)
- [Manager appearance and navigation](mobile-visual-identity.md)

## Usage

Use the authenticated manager drawer to switch between Painel and Clientes em risco, the two screens that read the portal. Pedidos, Clientes, Triagem and Contratos stay in the code, out of the drawer, until each one reads its API; opened by their address they show “Simulação”. Until the back serves past weeks, the example revenue history appears only beside example figures.

## Implementation notes

| View           | Difference from the source board                                                                                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sign-in        | The city and truck use an SVG adaptation with current semantic tokens. There is no synthetic multi-step preload or fixed expiry promise.                                                                |
| Overview       | Real metrics retain their separate comparison value. Historical series and agenda are examples. The portal response supplies no seller-by-state cross-tab, synchronization time, or rhythm calculation. |
| Risk           | Validated risk cards and filters replace the revenue-weighted coverage visualization and bulk outreach.                                                                                                 |
| Customer sheet | Illustrative details and rhythm appear in one view. Contact is a local message preview.                                                                                                                 |
| Customers      | Search and cards use the same local examples and shared components.                                                                                                                                     |
| Orders         | Filters, pagination and details use illustrative records.                                                                                                                                               |
| Triage         | The demonstration uses a PDF example name and fixed result. Native picker, upload, file analysis and download are outside the working demo.                                                             |
| Contracts      | The preview uses an ordered illustrative list and status filters.                                                                                                                                       |

The published board requires authentication. Pixel parity in both themes has not been established.
