## MODIFIED Requirements

### Requirement: Sign out

The app SHALL let the confirmed manager sign out from anywhere in the manager area through one action named “Sair” in the menu's expandable account section. Signing out MUST start erasing the stored token and the saved figures independently at the moment of the request, MUST ask the portal API to revoke the current session while waiting at most three seconds for it, and MUST then return to sign-in whatever the API answered, once the stored token has been deleted or overwritten. While the stored token cannot be removed, the app MUST NOT show sign-in or manager content.

#### Scenario: Manager signs out

- **WHEN** the manager opens the dashboard menu, expands the account section, chooses “Sair” and the API confirms the revocation
- **THEN** exactly one revocation request carries the current token as a Bearer credential and no body, the stored token is erased, sign-in is shown and no manager content remains

#### Scenario: Sign-out is available across the manager area

- **WHEN** the manager is on the dashboard or on the at-risk list
- **THEN** the menu offers exactly one action named “Sair” after the account section is expanded, the closed menu has no sign-out control, and signing out from the list returns to sign-in without the list remaining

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
- **THEN** the new token is stored, the dashboard opens with “Sair” available through the account section of its menu, and the second sign-out sends the new token once

#### Scenario: A delayed sign-out does not affect a newer session

- **WHEN** the previous session is rejected while its sign-out is pending, the manager signs in again and the old sign-out then settles
- **THEN** the new session stays open and its stored token is kept

#### Scenario: No sign-out without a confirmed session

- **WHEN** the app is at sign-in, offline with a saved session, or unable to verify a saved session
- **THEN** no “Sair” action is offered and no revocation is sent
