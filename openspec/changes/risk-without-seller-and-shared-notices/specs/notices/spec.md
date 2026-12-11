## Purpose

Keeps the notices the manager counted on home and the notices the manager reads in the list the same, without storing them on the device.

## ADDED Requirements

### Requirement: List opens with the counted reading

When the home shortcut holds a successful reading, the notices list SHALL open showing that same reading, with the same notices and read time, and SHALL NOT request `GET /api/v1/notices` on opening. This is an exception to the "Manager can view current notices" requirement of the `notices` change, whose scenario requests the endpoint when the manager opens the list, and to its "Connection status is not yet known" scenario, which attempts a read on opening. With no successful reading to share (list opened by address, shortcut still loading or failed), the list SHALL read as before. Retry, return to the foreground and reconnection SHALL read again.

#### Scenario: Count and list agree

- **WHEN** home shows "Avisos (1)", the server now has 2 notices and the manager opens the list
- **THEN** the list shows the 1 counted notice with its read time and makes no request, and returning home reads again and shows "Avisos (2)"

#### Scenario: Reading again in the list updates the shared reading

- **WHEN** the manager retries or returns to the foreground in the list and the read succeeds
- **THEN** a list opened afterwards shows the new reading

### Requirement: Only the latest successful reading is shared

A new read, a failed read, or a lost connection seen by the list or the focused shortcut SHALL discard the shared reading, and only the most recently started read SHALL be able to share its result. A home shortcut that is not focused SHALL neither discard nor change the shared reading. A list already showing a reading SHALL keep it while its own refresh is pending. The list SHALL open with the shared reading only while it is under 5 minutes old by the device clock; an older reading, or one dated after the device clock, SHALL be read again on opening. Its read time is shown.

#### Scenario: Newer read pending or failed

- **WHEN** the home shortcut starts a new read that is still pending, or failed, and the manager opens the list
- **THEN** the list makes its own request and does not show the earlier reading

#### Scenario: Offline

- **WHEN** the connection is lost and the manager is viewing the list, then it returns
- **THEN** the list shows the connection message, reads again on reconnection, and the earlier reading is not shared

#### Scenario: Old shared reading

- **WHEN** home shows "Avisos (1)" from a reading 5 minutes old or more, or dated after the device clock, and the manager opens the list
- **THEN** the list requests `GET /api/v1/notices`; if the server answers 401, the manager is sent to sign-in and no notice is shown

#### Scenario: Late answer of an older read

- **WHEN** an older read succeeds or fails after a newer one succeeded
- **THEN** a list opened afterwards shows the newer reading without a request

### Requirement: Shared reading ends with the session

The shared reading SHALL live in memory only, inside the authenticated manager session. It SHALL NOT be written to device storage, and SHALL NOT be shown after sign-out, session expiry or a new sign-in.

#### Scenario: New session

- **WHEN** the authenticated part of the app is removed and created again
- **THEN** no earlier reading is shown before a new request answers
