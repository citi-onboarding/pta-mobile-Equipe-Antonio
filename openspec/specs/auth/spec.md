# auth Specification

## Purpose

Establish and restore the sales manager's DistriLux mobile session, with access limited to the management role and expiry enforced by the portal API.

## Requirements

### Requirement: Secure API address in production

In the production environment the app SHALL refuse to start, naming `EXPO_PUBLIC_API_URL`, unless an API address is configured and it uses HTTPS. Outside production the app SHALL keep accepting an HTTP address and starting with no address configured.

#### Scenario: Plain HTTP address in production

- **WHEN** a production build starts with an `http://` address, in any letter case, or with an address without a scheme
- **THEN** it fails at start-up with an error that names `EXPO_PUBLIC_API_URL`

#### Scenario: Missing address in production

- **WHEN** a production build starts with the address unset, empty or blank
- **THEN** it fails at start-up with an error that names `EXPO_PUBLIC_API_URL`

#### Scenario: HTTPS address in production

- **WHEN** a production build starts with an `https://` address, in any letter case
- **THEN** it starts and uses that address without its trailing slash

#### Scenario: Local development

- **WHEN** a development build starts with `http://localhost:3001`, or with no environment and no address configured
- **THEN** it starts, using the local address or the demonstration address that never receives credentials
