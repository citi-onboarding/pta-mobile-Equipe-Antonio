## ADDED Requirements

### Requirement: Remove aggregate figures when manager access ends

The app SHALL make the retained reading unavailable immediately when access ends and attempt erasure independently of token cleanup. It SHALL erase any prior reading before replacing a token and require successful cleanup before sign-in proceeds.

#### Scenario: Sign-out and failed deletion (T11, T12, T21)

- **WHEN** the manager signs out and the API revocation succeeds or fails, or encrypted storage rejects deletion of either item
- **THEN** the app attempts removal of both items independently and can overwrite a reading it cannot delete; removing the token permits sign-in even if encrypted storage refuses both ways of removing the reading

#### Scenario: Revocation or a role change (T13)

- **WHEN** an authenticated request or session validation returns 401, or validation returns a different role
- **THEN** the app removes access to the saved readings and returns to sign-in with the snapshot cleared when storage allows it

#### Scenario: Orphaned or replaced data (T16, T17)

- **WHEN** startup has no readable token or a manager begins a new sign-in
- **THEN** the app attempts to erase leftovers; a replacement sign-in fails with existing storage feedback if erasure fails, and no new token is stored

## MODIFIED Requirements

### Requirement: Restore the manager's session

On Android and iOS the app SHALL persist only the accepted session token and the latest aggregate reading in encrypted device storage and confirm the user's role with the API before granting manager access. A browser session SHALL last for the current page lifetime.

#### Scenario: Native restart with a valid token

- **WHEN** the manager closes and reopens the Android or iOS app while her saved session is valid
- **THEN** the app waits for validation before exposing protected content, then opens the dashboard without another credential submission

#### Scenario: A stored session no longer belongs to the manager role

- **WHEN** the API returns a different role while validating a saved token
- **THEN** the token and saved figures are cleared and the app returns to sign-in

#### Scenario: Secure storage fails

- **WHEN** the app cannot read a saved token or cannot securely save a successful sign-in
- **THEN** protected content remains closed and a successful retry can establish a session

#### Scenario: Validation answers with something that is not a user

- **WHEN** the current-user check succeeds with a body that is not a portal user
- **THEN** the app keeps the saved token; content that was still closed stays closed and offers a retry, and a session already open stays open

#### Scenario: Retrying gives feedback

- **WHEN** the manager retries a blocked validation
- **THEN** the app says it is checking the session until the check settles

#### Scenario: A blocked session is spoken

- **WHEN** the app reports that it could not check the session while a screen reader is on
- **THEN** the app asks the screen reader to say the notice once, and again if a retry ends in the same notice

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

#### Scenario: Going back keeps what was loaded

- **WHEN** the manager returns from the at-risk list to the dashboard
- **THEN** the dashboard shows the same numbers with the same update time

#### Scenario: The active session expires

- **WHEN** the server identifies the current session as invalid at startup, on foreground resume or during an authenticated request
- **THEN** the app clears its active and saved session and the saved figures, hides protected content and returns to sign-in, including after another restart

#### Scenario: Delayed expiry from a previous session

- **WHEN** an unauthorized response arrives for an older session after the manager has signed in again
- **THEN** the newer session remains active

### Requirement: Offline restoration

If a previously accepted manager token is available and the app cannot validate it because the device is offline, the app SHALL show the connection status and a retry action, and SHALL keep the manager content closed until the session is validated. With a saved manager token, the app SHALL show available aggregate figures with their original fetch time only while less than 2 hours (the API session idle limit) have passed since the request that produced them; at that limit, or when that request is dated after the device clock, it SHALL hide and erase the figures without changing the token or the session status. While validation is in progress or fails while the device is online, it SHALL keep saved figures hidden.

#### Scenario: Offline startup with a saved session

- **WHEN** the app opens offline with a saved manager token
- **THEN** it shows a no-connection notice and a retry action, keeps the token, shows available aggregates with their fetch time, and keeps the dashboard and the at-risk list closed

#### Scenario: Saved figures reach the session limit offline (C1)

- **WHEN** the app opens offline with a saved manager token 2 hours or more after the request that produced the saved figures, the offline view stays open until that limit, or the app returns to the foreground after it
- **THEN** it shows only the no-connection notice and retry, erases the saved figures, keeps the token and stays offline without validating; figures 1 hour 59 minutes old are still shown

#### Scenario: Offline startup without a saved session

- **WHEN** the app opens offline without a saved manager token
- **THEN** it stays at sign-in, clears leftover figures and exposes neither dashboard numbers nor the at-risk list

#### Scenario: Reconnect or retry

- **WHEN** connectivity returns or the manager retries validation
- **THEN** a valid manager response opens the dashboard, an invalid session clears the offline view and returns to sign-in, and a transient failure keeps the recovery available

#### Scenario: Startup validation cannot confirm the manager (T20)

- **WHEN** validation is in progress or an online validation fails through a timeout, transport error or server error
- **THEN** the checking or retry feedback appears without stored figures

#### Scenario: Connectivity loss during an authenticated session

- **WHEN** the connection drops after the manager has loaded dashboard numbers
- **THEN** the app preserves the existing connection notice and last update time without reporting session expiry

### Requirement: Sign out

The app SHALL let the confirmed manager sign out from anywhere in the manager area. Signing out MUST start erasing the stored token and the saved figures independently at the moment of the request, MUST ask the portal API to revoke the current session while waiting at most three seconds for it, and MUST then return to sign-in whatever the API answered, once the stored token has been deleted or overwritten. While the stored token cannot be removed, the app MUST NOT show sign-in or manager content.

#### Scenario: Manager signs out

- **WHEN** the manager chooses “Sair” on the dashboard and the API confirms the revocation
- **THEN** exactly one revocation request carries the current token as a Bearer credential and no body, the stored token is erased, sign-in is shown and no manager content remains

#### Scenario: Sign-out is available across the manager area

- **WHEN** the manager is on the dashboard or on the at-risk list
- **THEN** one action named “Sair” is available, and using it from the list returns to sign-in without the list remaining

#### Scenario: Revocation fails

- **WHEN** the revocation fails on the network, receives a server error or is answered as unauthorized
- **THEN** the stored token is erased, sign-in is shown and the token is not written to any log

#### Scenario: A 401 while signing out is not an expired session

- **WHEN** the revocation, a foreground validation or a dashboard refresh answers unauthorized while signing out is pending
- **THEN** the app ends at sign-in once the stored token is removed, without saying “Sessão vencida. Entre novamente.”

#### Scenario: Revocation gets no answer

- **WHEN** the API does not answer the revocation
- **THEN** the stored token is already erased while the app says “Saindo…”, and sign-in is shown after three seconds

#### Scenario: Repeated activation while signing out

- **WHEN** the manager activates “Sair” again while signing out is pending
- **THEN** no second revocation starts, the action is reported as disabled and busy, and “Saindo…” is announced politely

#### Scenario: Restart after signing out

- **WHEN** the manager reopens the app after signing out, whether the revocation succeeded or failed offline
- **THEN** sign-in is shown and the app does not ask the API to validate a session

#### Scenario: Protected content stays closed after signing out

- **WHEN** after signing out the manager goes back or opens either manager destination directly
- **THEN** the app ends at sign-in without displaying protected content, and later requests carry no token

#### Scenario: The stored token cannot be deleted

- **WHEN** deleting the stored token fails during sign-out
- **THEN** the app overwrites it with an empty value, shows sign-in, and a restart with that value stays at sign-in without validating a session

#### Scenario: The stored token cannot be deleted or overwritten

- **WHEN** both deleting and overwriting the stored token fail during sign-out, whatever the API answers
- **THEN** manager content closes and the app says “Não foi possível apagar o acesso salvo neste aparelho” with “Tentar novamente”, sign-in is not shown, and direct links to sign-in or to either manager destination keep that notice

#### Scenario: Retrying the removal

- **WHEN** the manager chooses “Tentar novamente” while the storage still fails, and again after it works
- **THEN** each attempt sends one revocation with the same token even on a double activation, says “Saindo…” and reports the action as disabled and busy while pending; a failed attempt keeps the notice and announces it again, and a successful one removes the token and shows sign-in, which remains after a restart

#### Scenario: The session is rejected while the token cannot be removed

- **WHEN** the revocation or a foreground validation reports the session as unauthorized, or the validation reports a role other than manager, while signing out is pending or after it failed
- **THEN** sign-in is not shown before the stored token has been removed

#### Scenario: Restart with the token still stored

- **WHEN** the app is closed on the failure notice and reopened while the storage still fails
- **THEN** manager content stays closed with the unverified-session notice while the API is unreachable, and the session is restored if the API still accepts the token

#### Scenario: Signing in again after signing out

- **WHEN** the manager signs in again and later signs out again
- **THEN** the new token is stored, the dashboard opens with “Sair” available, and the second sign-out sends the new token once

#### Scenario: A delayed sign-out does not affect a newer session

- **WHEN** the previous session is rejected while its sign-out is pending, the manager signs in again and the old sign-out then settles
- **THEN** the new session stays open and its stored token is kept

#### Scenario: No sign-out without a confirmed session

- **WHEN** the app is at sign-in, offline with a saved session, or unable to verify a saved session
- **THEN** no “Sair” action is offered and no revocation is sent
