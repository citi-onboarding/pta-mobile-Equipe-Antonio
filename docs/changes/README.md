# Change Documentation

This directory holds the living documentation for each shipped feature or
change in this project.

Each file describes the current state of a change — not a changelog of what
happened over time, but a snapshot of what exists and how it works, kept up
to date as the change evolves.

## How to create a new change doc

1. Copy `docs/templates/change.md` into this directory.
2. Rename it to match the OpenSpec `change-id` for this change (same
   identifier used in `openspec/changes/`).
3. Fill in the front matter and all required sections (`Objective`,
   `Change made`, `Resulting behavior`, `Impact`, `Validations executed`,
   `Related artifacts`). `Usage` and `Implementation notes` are optional.
4. The doc is created or updated within the same branch/PR as the change
   itself, finalized during Consolidation — after tests pass and
   `openspec validate --strict` succeeds — not written after the fact in a
   separate PR.
5. If this change also produced an architectural decision that meets the ADR
   trigger criteria (see `docs/adr/README.md`), open a corresponding
   `docs/adr/NNNN-*.md` and reference it via `related_adrs` in this doc's
   front matter. Most changes won't need one — that's expected, not a gap.
6. Open a Pull Request for team review.
7. After merge, update the table below.

## Index

| Change ID                                                                           | Title                                                        | Status      | Related ADRs                                            |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------ | ----------- | ------------------------------------------------------- |
| [risk-without-seller-and-shared-notices](risk-without-seller-and-shared-notices.md) | Customers at risk without a seller, and one notices reading  | in-progress | —                                                       |
| [auth-production-api-address](auth-production-api-address.md)                       | Require an HTTPS API address in production                   | in-progress | —                                                       |
| [churn-risk-portal-data](churn-risk-portal-data.md)                                 | Real churn-risk customers in the manager app                 | in-progress | [ADR-0004](../adr/0004-mobile-offline-figures.md)       |
| [notices](notices.md)                                                               | Notices in the manager app                                   | in-progress | —                                                       |
| [manager-mobile-redesign](manager-mobile-redesign.md)                               | Adapt the eight mobile manager views                         | in-progress | [ADR-0005](../adr/0005-mobile-appearance-preference.md) |
| [mobile-visual-identity](mobile-visual-identity.md)                                 | Add the shared manager drawer and appearance preference      | in-progress | [ADR-0005](../adr/0005-mobile-appearance-preference.md) |
| [manager-home-return-refresh](manager-home-return-refresh.md)                       | Refresh the manager home when the app returns                | in-progress | —                                                       |
| [churn-risk-record-validation](churn-risk-record-validation.md)                     | Check churn-risk records before they reach the list          | in-progress | —                                                       |
| [manager-home-offline-figures](manager-home-offline-figures.md)                     | Keep the manager's latest totals available offline           | in-progress | [ADR-0004](../adr/0004-mobile-offline-figures.md)       |
| [distrilux-identity](distrilux-identity.md)                                         | Move the manager app to the DistriLux v2 identity            | in-progress | [ADR-0003](../adr/0003-mobile-theme-variables.md)       |
| [auth](auth.md)                                                                     | Manager-only mobile sign-in and sign-out                     | in-progress | [ADR-0002](../adr/0002-mobile-manager-session.md)       |
| [churn-risk](churn-risk.md)                                                         | Customers at churn risk in the manager app, with sample data | in-progress | —                                                       |
| [manager-home](manager-home.md)                                                     | Manager home with sample data                                | in-progress | —                                                       |
| [manager-home-real-numbers](manager-home-real-numbers.md)                           | Real revenue and overdue readings on manager home            | in-progress | —                                                       |

<!--
Add one row per change doc.
Possible status values: in-progress · shipped · deprecated
Leave "Related ADRs" as — when the change didn't meet the ADR trigger criteria.
-->
