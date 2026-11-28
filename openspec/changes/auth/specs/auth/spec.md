## Purpose

Establish and restore the sales manager's DistriLux mobile session, with access limited to the management role and expiry enforced by the portal API.

## ADDED Requirements

### Requirement: Sign-in with portal credentials

The app SHALL sign the sales manager in with the same email and password as the DistriLux portal and show the dashboard on success.

#### Scenario: Manager signs in

- **WHEN** a manager submits valid portal credentials
- **THEN** the existing API receives the credentials with the original password, a single submission is pending, and the dashboard opens after the native session is securely saved

#### Scenario: Other portal roles are denied

- **WHEN** the API accepts the credentials of a seller, finance user or administrator
- **THEN** the app shows “O app é exclusivo da gerência”, stays at sign-in and retains no session or credentials from the attempt

#### Scenario: Required fields and incorrect credentials

- **WHEN** a required field is empty, the email is malformed, or the API rejects input or credentials
- **THEN** accessible feedback identifies how to retry without establishing a session, and invalid credentials display “E-mail ou senha incorretos” without identifying the incorrect field

#### Scenario: Temporary service failure or unexpected response

- **WHEN** a sign-in request is throttled, times out, fails on the network, receives a server error, or returns a malformed success response
- **THEN** the app remains signed out, provides accessible feedback and leaves retry to the user subject to the API's limits

#### Scenario: Accessible entry and submission

- **WHEN** a user navigates the sign-in form by assistive technology or by keyboard on web and submits
- **THEN** fields have spoken labels, the password is masked, pending and error states are communicated in text, and repeated activation during one request starts no second submission

### Requirement: Restore the manager's session

On Android and iOS the app SHALL persist only the accepted session token in encrypted device storage and confirm the user's role with the API before granting manager access. A browser session SHALL last for the current page lifetime.

#### Scenario: Native restart with a valid token

- **WHEN** the manager closes and reopens the Android or iOS app while her saved session is valid
- **THEN** the app waits for validation before exposing protected content, then opens the dashboard without another credential submission

#### Scenario: A stored session no longer belongs to the manager role

- **WHEN** the API returns a different role while validating a saved token
- **THEN** the token is cleared and the app returns to sign-in

#### Scenario: Secure storage fails

- **WHEN** the app cannot read a saved token or cannot securely save a successful sign-in
- **THEN** protected content remains closed and a successful retry can establish a session

#### Scenario: Web reload

- **WHEN** an authenticated browser page reloads
- **THEN** sign-in is required again and there is no token in browser persistence

### Requirement: Protect manager content and expire sessions

Only a confirmed manager SHALL navigate the dashboard and the at-risk customer list. The app SHALL return to sign-in when the server rejects the current session on launch, return to the foreground, or an authenticated request.

#### Scenario: Direct access and back navigation

- **WHEN** a signed-out user opens either manager destination directly or returns to it through history after expiry
- **THEN** the app goes to sign-in without displaying the protected content

#### Scenario: Existing manager navigation

- **WHEN** an authenticated manager opens the at-risk list from the dashboard and goes back
- **THEN** the list opens at its existing address and back returns to the dashboard

#### Scenario: The active session expires

- **WHEN** the server identifies the current session as invalid at startup, on foreground resume or during an authenticated request
- **THEN** the app clears its active and saved session, hides protected content and returns to sign-in, including after another restart

#### Scenario: Delayed expiry from a previous session

- **WHEN** an unauthorized response arrives for an older session after the manager has signed in again
- **THEN** the newer session remains active

### Requirement: Scope authenticated traffic to the DistriLux API

The app SHALL send the active token as a Bearer credential on authenticated requests to the configured DistriLux API.

#### Scenario: Public sign-in and requests to other origins

- **WHEN** the app submits sign-in, makes an authenticated request to the configured API or makes a request to a different origin
- **THEN** only the authenticated request to the configured API carries the automatically attached token

### Requirement: Offline restoration

If a previously accepted manager token is available and the app cannot validate it because the device is offline, the app SHALL show the connection status and any available last dashboard numbers and their original fetch time. The offline numbers SHALL be read-only while validation is pending.

#### Scenario: Offline startup with and without prior data

- **WHEN** the app opens offline with a saved manager token
- **THEN** it shows a no-connection notice and any available last dashboard numbers with their original timestamp, or the notice and a retry action if no data is available, and the at-risk list remains closed

#### Scenario: Offline startup without a saved session

- **WHEN** the app opens offline without a saved manager token
- **THEN** it stays at sign-in without exposing dashboard numbers or the at-risk list

#### Scenario: Reconnect or retry

- **WHEN** connectivity returns or the manager retries validation
- **THEN** a valid manager response opens the dashboard, an invalid session clears the offline view and returns to sign-in, and a transient failure keeps the recovery available

#### Scenario: Connectivity loss during an authenticated session

- **WHEN** the connection drops after the manager has loaded dashboard numbers
- **THEN** the app preserves the existing connection notice and last update time without reporting session expiry
