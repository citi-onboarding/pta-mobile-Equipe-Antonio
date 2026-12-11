## Context

See `proposal.md` for motivation. The churn-risk adapter (`api/get-churn-risk.ts`) maps the portal record into `ChurnRiskRecord`, where the seller needs a non-blank id and name. `useNotices` is called twice, by `NoticesShortcut` (remounted by `key` when home gains or loses focus, reading only while focused) and by `NoticesScreen`.

## Goals / Non-Goals

**Goals:** Rows and counts agree for customers without a seller; the list shows the reading the shortcut counted; nothing about notices outlives the session.

**Non-Goals:** Changing the record schema, the server contract, the session code, when the home numbers are read, or caching notices on the device.

## Decisions

- Adapt in the portal adapter: a `seller` that is blank text or `null` becomes `{ id: "Sem vendedor", name: "Sem vendedor" }`. The record schema stays strict. Alternative, an optional seller in the type: rejected, it spreads a nullable through grouping, filtering and rows for one case. The constant `NO_SELLER` lives in `src/features/churn-risk/no-seller.ts`, a runtime module (`types.ts` is type-only and out of coverage).
- `SellerGroup` and `ChurnRiskRow` compare the seller name with `NO_SELLER`. The seller filter lists "Sem vendedor" like any other seller.
- `NoticesProvider` (`src/features/notices/shared-reading.tsx`) holds the last successful reading in React state and a generation counter. A read starts by discarding the reading and gets a function that stores its result only if no read started and no connection loss happened since. A failed read therefore leaves nothing shared and needs no further step. Alternative, a module-level cache: rejected, it would outlive sign-out.
- The provider is mounted in `src/app/(manager)/_layout.tsx` around the authenticated `Stack` only, so sign-out and 401 drop it with the tree.
- `useNotices` takes `reuseSharedReading` (default `false`). The list screen passes `true`; the shortcut keeps the default and reads each time home is focused. The option applies to the opening read only: retry, foreground return and reconnection read as before. An inactive reader returns before touching the shared reading.
- Without a provider the hook behaves as before.
- The barrel now also exports `NoticesProvider`. This replaces the "only `NoticesScreen` and `NoticesShortcut`" decision of the `notices` change.
- The list reuses the shared reading only while it is under 5 minutes old (`Date.now() - fetchedAt`; a reading dated after the device clock counts as too old, as in `last-figures-store.ts`). Older, the list reads again. Without a limit, a panel kept open in the foreground past the API's 2 h idle limit, or with the session revoked elsewhere, would show the notices without asking the server; the read gives the API the chance to answer 401 and send the manager to sign-in. 5 minutes is enough for the shortcut and the list to agree.
- No new token, dependency or native change. No ADR: the choices are local and reversible.

## Spec archiving

The base requirements are in unarchived changes, so this delta only adds requirements, each naming the clause it makes an exception to. Archive this change after `churn-risk`, `churn-risk-record-validation`, `churn-risk-portal-data`, `manager-mobile-redesign` and `notices`, turning these requirements into MODIFIED ones then.

## Risks / Trade-offs

- A real seller code spelled "Sem vendedor" would be treated as no seller → seller codes are ERP codes; accepted.
- The revenue panel counts customers without a seller in its total although they cannot be forwarded → accepted; they still have to be seen.
- The list can show a reading up to 5 minutes old → its read time is visible, and a foreground return reads again.
