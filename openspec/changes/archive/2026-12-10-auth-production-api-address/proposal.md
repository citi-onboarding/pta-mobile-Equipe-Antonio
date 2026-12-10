## Why

A production build accepts a plain `http://` API address, which would send the manager's password and session token unencrypted, and it silently falls back to a demonstration address when the address is missing (finding S3-36-A4, low).

## What Changes

- **BREAKING**: with `EXPO_PUBLIC_ENV=production`, the app refuses to start when the API address is missing or does not use HTTPS.
- Other environments keep today's behavior, including `http://localhost` and starting with no `.env`.

## Capabilities

### New Capabilities

- `auth`: the rule for the API address that receives the manager's credentials and session token in production. `openspec/specs/auth/` does not exist yet; the `auth` change that describes sign-in is still active.

### Modified Capabilities

None.

## Impact

- Environment: no new variable. A production build now requires `EXPO_PUBLIC_API_URL` with `https://`; `README.md` and `.env.example` say so.
- Security and privacy: no password or token goes over plain HTTP from a production build (RN-14).
- Navigation, deep links, API contract, accessibility: none.
- Native build: none, JavaScript only.
- In scope: `src/config/env.ts`, its tests and the two documentation lines.
- Out of scope: HTTPS rules for `staging`; a production build that omits `EXPO_PUBLIC_ENV` (it counts as development); the portal; the server.
