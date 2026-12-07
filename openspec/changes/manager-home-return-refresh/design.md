## Context

See proposal.md for the motivation. Before this change the overview computed its update text with `describeUpdateTime(updatedAt, new Date())` while it rendered, so the text was right only when something rendered it again. `useManagerNumbers` owns the reading: `load()` aborts the previous request, ignores stale answers through a sequence number, keeps the previous pair when a refresh fails, and saves the complete aggregate pair (S2-19). `SessionProvider` already listens to `AppState` and revalidates the token on a foreground entry when the connection is not known to be lost; it handles 401 by clearing the session, and the hook ignores 401. `useIsOnline` in `src/shared/hooks` is the only connection detector.

## Goals / Non-Goals

**Goals:**

- Redraw and, when online, read again on a foreground entry, from the hook that owns the reading.
- Never send a second reading while one is in flight because of a return.

**Non-Goals:**

- A timer for the day change while the app stays in the foreground.
- Changing pull to refresh or retry: both still restart the reading, aborting the one in flight.

## Decisions

- **D1 — Listen in `useManagerNumbers`.** The hook already owns loading, refresh and abort, so the return is one more trigger of the same `load()`. Rejected: listening in the screen (screens only render, AGENTS.md "Architecture & Testability"); listening in `SessionProvider` (it would have to know about the dashboard, against R4's direction of shared code).
- **D2 — Foreground entry is `previous !== "active" && next === "active"`**, the rule of `SessionProvider` and `useOfflineFigures`, so the three listeners agree on what a return is. On iOS this includes `inactive → active`.
- **D3 — The clock is state, passed down as `now`.** The hook keeps `now`, sets it on every foreground entry and whenever the current reading settles, and the screen hands it to `describeUpdateTime`. Rejected: redrawing through a counter and reading `new Date()` while rendering. `app.json` enables the React Compiler, which memoizes that text while its inputs stay the same, so the app kept showing the old text although Jest, running without the compiler, passed. Jest now compiles with it (`jest.config.js`).
- **D4 — Read only when `useIsOnline()` is `true`** (task card: "se use-is-online disser que há rede"). `null` (unknown) and `false` read nothing. The listener reads the latest value from a ref, so it does not resubscribe on every connection change. This differs on purpose from `SessionProvider`, which revalidates unless the phone is known to be offline: a failed dashboard read would only add an error banner, while a skipped one keeps the numbers and their dated time.
- **D5 — In-flight guard (task S2-30, decision D1 by Kaio).** A ref is set when `load()` starts and cleared when the current reading settles. A foreground entry skips `load()` while it is set. No time window: a second return after a fast reading reads again, which is cheap and correct. Pull to refresh and retry ignore the guard, as today.
- **D6 — Nothing new is stored.** The return calls the same `load()`, which saves the aggregate pair through `lastFigures.save` exactly as a pull to refresh does.

## Risks / Trade-offs

- [Two listeners react to one return: the session revalidation and the dashboard read] → both are independent requests; a 401 on either goes through `SessionProvider`, and the hook ignores 401. A route test covers the expired session on return.
- [An `inactive → active` change on iOS, such as pulling down the control centre, reads again] → same rule as the session revalidation; the cost is two small GETs.
- [An existing route test reaches only the first registered `change` listener] → the provider registers first, so that test keeps its request count; the new route test calls every listener.

## Migration Plan

JavaScript only. Rollback is reverting the commit; no stored data changes shape.
