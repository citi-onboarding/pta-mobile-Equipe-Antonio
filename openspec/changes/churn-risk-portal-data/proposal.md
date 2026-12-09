## Why

The manager's home currently presents sample churn-risk counts while revenue and overdue figures are real, and the risk list has no portal-backed source. The S3-01 contract is now available, so the app can complete F16 with validated, read-only risk data and clearly dated results.

## What Changes

- Read `GET /api/v1/churn-risk` through the authenticated HTTP client and validate its summary and customer records; invalid records are omitted and reported without breaking the list.
- Use server counts for both the list and the home card, show the calculation date, and identify `days_rule` scores as provisional.
- Keep sample risk records only when no API is configured; never fall back to samples after a real request fails.
- Show an offline connection message in the list and retain the last risk aggregates with the existing offline figures, without retaining customer details.
- Isolate risk-read failures from revenue and overdue readings, and remove the sample risk card from home loading and error states.
- Out of scope: contact actions, risk filters, local customer storage, route or permission changes, and notifications.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `churn-risk`: portal-backed records, authoritative counts, provisional-score notice, and offline list behavior.
- `churn-risk-record-validation`: malformed portal records are omitted and counted in the notice, while server counts remain authoritative.
- `manager-home`: show real risk aggregates with date and provisional notice; isolate unavailable risk data.
- `auth`: include the minimal risk aggregates in the existing bounded offline restoration record.

## Impact

- Affected code: `src/features/churn-risk`, `src/features/manager-home`, `src/services/churn-risk`, and `src/services/storage`, plus their tests and shared dashboard mocks.
- API: consumes the existing S3-01 `GET /api/v1/churn-risk` contract with the manager's session; no server change.
- Security and privacy: the server remains responsible for authorization and risk computation. Only high/medium aggregate counts, calculation date, and source join the existing versioned offline record; no customer names or codes are stored.
- Accessibility: offline state is announced, status includes text and an icon, and the provisional notice is included in the card's accessible name.
- No new environment variable, dependency, permission, route, or native configuration. This ships as JavaScript only and does not require a new native build.
- Documentation: update the offline figures ADR and write the change summary before archiving. The PR must include the research plan, accepted trade-offs, validation evidence, and device checks performed or not performed.
