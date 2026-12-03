## Why

The manager currently sees illustrative revenue and overdue counts on the home screen. S2-17 connects those indicators to the portal API so she can use actual commercial numbers and refresh them on demand.

## What Changes

- Read the last closed week's revenue and previous week's total from the portal API, showing reais and the change against the previous week.
- Read the overdue customer list from the portal API and show the distinct count and overdue total.
- Keep only the churn-risk indicator as sample data, visibly labeled.
- Add initial loading, pull to refresh, retryable errors, and session-expiry behavior. A failed or malformed pair of responses never appears as valid numbers.
- Replace the existing whole-percent presentation for real revenue with one decimal place, following the S2-17 example.

## Capabilities

### New Capabilities

- `manager-home`: Real portal dashboard readings and their user-visible states. The earlier `manager-home` change remains active rather than consolidated under `openspec/specs/`, so this delta continues that capability.

### Modified Capabilities

None in the consolidated spec tree.

## Impact

- Mobile `src/features/manager-home/`, its tests, and the existing HTTP session binding. Navigation and deep links remain the same; expired sessions use the current manager layout redirect to login.
- Reads `GET /api/v1/sales-dashboard/weekly-revenue` and `GET /api/v1/sales-dashboard/overdue-customers` at the configured `EXPO_PUBLIC_API_URL` origin. The app never calls the ERP. Responses are schema-validated. The server enforces manager authorization (RN-08).
- Adds the pure JavaScript Zod dependency; no new permission, config plugin, native dependency, or native build is needed for the product change. The repository export gate runs because dependencies change. No secret or personal data is introduced to the bundle or logs.
- Loading, error, sample status, and retry controls use existing DistriLux tokens and accessible labels. README and change summary describe the real-data requirement and manual setup.
- Offline number persistence belongs to S2-19; real churn risk belongs to F27; notices belong to F17. This change does not alter those features.
