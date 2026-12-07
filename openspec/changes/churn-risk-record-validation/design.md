## Context

See proposal.md for the motivation. A source (`ChurnRiskSource`) returns `{ records, isSample }`; today only the sample source exists, and F27 will add a portal source with the same type. `useChurnRisk` selects the records with `selectAtRisk` (latest record per customer, active, high before medium) and, as a guard, fails the read when a listed record's date cannot be printed. The row reads `record.seller.name` and `formatCalendarDate(record.calculatedOn)` while it renders. The screen draws everything in a `ScrollView` with `map`, and the loading state is an `ActivityIndicator` with a label, which TalkBack and VoiceOver do not announce by themselves.

## Goals / Non-Goals

**Goals:**

- One check, shared by every source, that turns raw records into valid records plus a count of rejected ones.
- `selectAtRisk` and the row keep receiving only valid records.

**Non-Goals:**

- The F27 portal source and its envelope.
- Recording which record was rejected or why; the manager sees a count only.

## Decisions

- **D1 — `schemas.ts` holds the Zod schema of `ChurnRiskRecord` and `parseChurnRiskRecords(input: unknown)`**, which returns `{ records, rejected }` (task card). Each element is checked on its own with `safeParse`, so one bad record never fails the others. The input itself must be an array; anything else throws, which the hook turns into the read error ("Unreadable data"). The schema is typed against `ChurnRiskRecord` (`z.ZodType<ChurnRiskRecord>`), so the type and the check cannot drift apart. Same Zod 4 style as `manager-home/api/schemas.ts`.
- **D2 — Field rules.** Non-blank strings use a check that does not transform the value (no trimming), so what is shown is what was sent. The band is an exact `enum` of `high`, `medium`, `low`: "HIGH" or "critical" is rejected, because guessing a band would show a risk the model did not give (RN-20). The date uses `z.iso.date()`, which rejects days that do not exist (checked: `2026-02-30`, `2026-02-29` and a date with a time are rejected; `2028-02-29` passes), matching what `formatCalendarDate` accepts. Unknown extra fields are dropped by the object schema.
- **D3 — The source validates; the reading carries `rejected`.** `ChurnRiskReading` becomes `{ records, rejected, isSample }`, and the sample source passes its fixed records through the same check, so the sample path and the F27 path are one path. Rejected: validating inside the hook, which the task card places in the source.
- **D4 — The hook keeps its date guard as defence in depth.** The guard covers the date only: a source that skips `parseChurnRiskRecords` and hands over a listed record with an unprintable date fails the read with the error state. It does not cover the other fields, so a record without a seller from such a source would still break its row; F27 must build its reading with the check. The existing guard tests stay as they are.
- **D5 — Notice wording and look.** "1 registro com problema não aparece" / "<n> registros com problema não aparecem", in the caution tone with the caution `StatusIcon`, the same treatment as "dados de exemplo" (citi-distrilux-design: status never by color alone; `text-warn` on the surface). Shown under the counts in the success state only.
- **D6 — `FlatList`.** The header (back control, title, loading, error, counts and notices) is the list header; the rows are the items, keyed by customer identifier; the empty message is the list's empty component, shown only on success. Safe-area paddings and the page classes stay on the list itself, so the layout tests keep holding.
- **D7 — Loading announcement.** `AccessibilityInfo.announceForAccessibility("Carregando clientes em risco…")` each time the list enters the loading state (opening and retry), from an effect of the screen keyed on that state, as the overview announces its error (design D7 of `manager-home-real-numbers`: a live region alone is not announced on Android). The text stays with the rest of the copy in the screen; the hook keeps only the read state. On the web the call does nothing (react-native-web 0.21.4), which the task does not require.

## Risks / Trade-offs

- [A stricter check hides records the F27 source sends in a slightly different shape, such as an upper-case band] → they are counted in the notice, never silently dropped; F27 aligns its adapter with this schema.
- [The announcement fires also for the sample source, which resolves at once] → one short announcement per read, the same text the indicator already carries.
- [`FlatList` renders only the first rows in tests] → tests that count rows use lists shorter than the initial batch; the long-list test asserts the virtualization itself.

## Migration Plan

JavaScript only. Rollback is reverting the commits; nothing is stored.
