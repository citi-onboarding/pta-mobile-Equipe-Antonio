## Context

See `proposal.md`. The existing home renders a `ManagerOverview` with all four sample values; the manager route supplies navigation to the risk list. The S1-09 `SessionProvider` binds a bearer token to `httpClient` and invalidates it on a portal 401. The S1-16 backend contract has a weekly-revenue object and an overdue-customer array. The mobile checkout uses Expo SDK 58, while `openspec/config.yaml` still mentions 57.

## Goals / Non-Goals

**Goals:** Keep the screen presentational, validate the full API boundary, commit a revenue/overdue pair atomically, and make refresh and expired-session feedback observable. Preserve the existing risk list entry and design system.

**Non-Goals:** Disk cache, offline restoration, ERP access, real churn risk, notifications, or a new auth mechanism.

## Decisions

1. **API boundary.** Add a `manager-home/api/` service that calls the existing `httpClient` with relative `/api/v1/...` paths and validates the full S1-16 payloads with Zod 4, following the S1-17 web fields. A direct `fetch`, a partial schema that ignores malformed nested fields, or a separate token read would bypass existing boundary and session behavior. Enforce finite safe integer cents, valid civil dates, distinct overdue customer identifiers, and a complete Monday-to-Sunday week. The server remains authoritative for which week is closed; the client does not send a device-derived `weekStart`.
2. **Atomic state.** A feature hook fetches both readings together and commits a single overview only after both parse. On initial failure, it has no real overview and shows retry. On failed refresh, it retains the prior complete overview and its timestamp and shows a retryable refresh error. This preserves the current mounted-screen offline presentation without implementing S2-19 persistence. A request sequence and cancellation on unmount prevent an older result replacing a newer one.
3. **Presentation.** Keep `ManagerHomeScreen` as a renderer that receives overview state and intent callbacks. Keep risk sample values in `sample-data.ts` only; each card has its own `isSample` value. Use `closed-week.ts` for existing date formatting, `update-time.ts` for the successful fetch time, and adapt `week-comparison.ts` to signed tenths of a percent. A zero or negative previous total still yields no comparison.
4. **Session feedback.** Extend the session context with an expired-session reason when the active portal request returns 401. The existing invalidation clears SecureStore and routes to login; the login view shows "Sessão vencida. Entre novamente." This reason is cleared after a successful sign-in and is absent for a normal signed-out state or wrong-role rejection.
5. **Interface.** Use the existing `Button`, `IndicatorCard`, `OverviewSection`, `OfflineNotice`, and `StatusIcon`. Loading uses `text-ink-muted`; error uses `bad`/`bad-bg`; sample risk uses `warn`/`warn-bg`; all are DistriLux tokens already in `src/styles/tokens.json`. Retry is a secondary action, accessible as a button. The `RefreshControl` follows platform behavior and the screen's safe-area padding remains.
6. **Dependency and build.** Zod is a pure JavaScript direct dependency pinned exactly; no native module, permission, or `app.json` change. Run `pnpm build` and `pnpm run doctor` because the dependency graph changes, though no new native build is required for the delivered behavior. A local `.env` must point `EXPO_PUBLIC_API_URL` to the portal origin, never the ERP or a secret.

## Risks / Trade-offs

- A device with a wrong clock could disagree with the server about a week; trust the server's default closed week and validate the returned calendar shape, not device time.
- A refresh can fail halfway; atomic commit and a visible error prevent mixed freshness.
- The existing HTTP client invokes session invalidation before it throws 401; the hook must not replace the login transition with a generic dashboard error.
- API deployment may lag the code; test with the S1-16 back worktree locally and report a device or deployed API check only after it actually runs.
- S2-18 may also edit manager layout; avoid that file unless the screen cannot expose required feedback otherwise and reconcile before PR.

## Migration Plan

Install the pinned dependency; use the existing `EXPO_PUBLIC_API_URL` setting for a portal origin. Deploy the JavaScript update after the API routes are available. Rollback is reverting this branch; no stored data is migrated.
