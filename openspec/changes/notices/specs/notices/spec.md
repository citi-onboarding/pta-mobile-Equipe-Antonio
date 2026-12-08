## Purpose

Provides the manager with current portal notices about contract deadlines and orders waiting for finance, including when the information was obtained and clear feedback when it is unavailable.

## ADDED Requirements

### Requirement: Manager can view current notices

The system MUST let an authenticated manager retrieve and view notices returned by the portal API in the order received, preserving each non-blank title and detail exactly as provided, and show when the data was obtained.

#### Scenario: Display server notices and read time

- **WHEN** the portal returns two valid notices and the manager opens the notices list
- **THEN** the system requests `GET /api/v1/notices` with the manager session, displays both titles and details verbatim in server order, and displays the read time

#### Scenario: Display an empty result

- **WHEN** the portal returns an empty notices list
- **THEN** the system displays "Nenhum aviso agora" and the read time

#### Scenario: Display sample notices only when API is not configured

- **WHEN** the API is not configured and the manager opens notices
- **THEN** the system displays the sample notices marked "dados de exemplo" and identifies their companies as examples
- **AND** the system makes no network request

#### Scenario: Do not substitute samples after a real request fails

- **WHEN** the API is configured and a request fails
- **THEN** the system displays an error and retry action without displaying sample notices or sample-data labeling

#### Scenario: Reject an invalid envelope

- **WHEN** the API response is not a valid notices envelope
- **THEN** the system displays an error and retry action

### Requirement: Invalid individual notices are excluded safely

The system MUST exclude individual notices with an unsupported kind, blank title or detail, or invalid reference date, preserve the order of valid notices, and tell the manager how many items were excluded.

#### Scenario: Exclude invalid notices and report the count

- **WHEN** a response contains two valid notices and three invalid notices
- **THEN** only the two valid notices are displayed and the system says "3 avisos com problema não aparecem"

#### Scenario: Report one excluded notice grammatically

- **WHEN** a response contains one invalid notice
- **THEN** the system says "1 aviso com problema não aparece"

### Requirement: Notice availability follows connectivity

The system MUST hide notices and their read time while offline, explain that a connection is required, avoid reads while offline, and read again when connectivity returns.

#### Scenario: Open while offline

- **WHEN** the manager opens notices while the device is offline
- **THEN** the system displays "Conecte-se para ver os avisos", announces it to assistive technology, and makes no request

#### Scenario: Connection status is not yet known

- **WHEN** the manager opens notices before connectivity has been determined
- **THEN** the system attempts to read notices

#### Scenario: Connection drops after notices load

- **WHEN** the manager is viewing notices and connectivity is lost
- **THEN** the system hides the notices and read time and displays only the connection-required message

#### Scenario: A request completes after connectivity is lost

- **WHEN** a notice request is in flight and connectivity is lost before it completes
- **THEN** its late result does not restore notices or the read time

#### Scenario: Connection returns

- **WHEN** connectivity returns while notices are open
- **THEN** the system reads notices again

### Requirement: Notice reads refresh on foreground return

The system MUST refresh notices when the app returns to the foreground while the list is active, prevent overlapping reads, retain the last successful list until the refresh settles, and show an error if the refresh fails.

#### Scenario: Refresh after foreground return

- **WHEN** the app returns to the foreground while notices are active and no read is in flight
- **THEN** the system starts exactly one read and updates the read time when it settles

#### Scenario: Do not overlap reads

- **WHEN** the app returns to the foreground while a notice read is in flight
- **THEN** the system does not start a second read

#### Scenario: Keep prior notices during refresh

- **WHEN** a successful list is visible and a refresh is in progress
- **THEN** the system keeps the list visible until the refresh settles

#### Scenario: Refresh failure

- **WHEN** a refresh fails
- **THEN** the system displays the error and retry action

#### Scenario: Retry after an error

- **WHEN** the manager chooses to retry after a read error
- **THEN** the system makes a new read and displays the returned notices on success

### Requirement: Notice data is not persisted

The system MUST NOT write notices or notice-derived data to device storage.

#### Scenario: Successful read does not write storage

- **WHEN** a notice read succeeds
- **THEN** the system makes no device-storage write for the notice data

### Requirement: Notice information is accessible

The system MUST expose loading, resulting count, and individual notices to assistive technology with meaningful text labels, and MUST pair status colors with status text and an icon.

#### Scenario: Announce loading and result count

- **WHEN** a notice read starts and then succeeds
- **THEN** the system announces "Carregando avisos…" once for that read and announces the resulting notice count when loading ends

#### Scenario: Expose each notice as one accessible item

- **WHEN** notices are displayed
- **THEN** each notice is one accessible item labelled with its title and detail, and its status is conveyed by both icon and text

### Requirement: Manager home provides a counted notices shortcut

The system MUST provide a shortcut to the notices list on manager home. It MUST show the count of valid notices only after a successful read, omit the count while loading, offline, or in error, and identify sample data.

#### Scenario: Show the successful notice count

- **WHEN** the manager home is focused and a notices read succeeds with two valid notices
- **THEN** the shortcut says "Avisos (2)"

#### Scenario: Do not invent or retain a count

- **WHEN** the notices read is loading, offline, or has failed
- **THEN** the shortcut says "Avisos" without a number

#### Scenario: Count only notices that can be shown

- **WHEN** the response includes valid notices and rejected notices
- **THEN** the shortcut count includes only valid notices

#### Scenario: Identify sample data accessibly

- **WHEN** the API is not configured and sample notices load
- **THEN** the shortcut displays "Avisos (2)" and "dados de exemplo" in its text and accessible name

#### Scenario: Refresh after returning home

- **WHEN** the manager leaves home and returns after the server's notice count changes
- **THEN** the shortcut shows the newly obtained count

#### Scenario: Do not read while home is not focused

- **WHEN** the manager is viewing another route
- **THEN** the home shortcut makes no notices request

#### Scenario: Open notices from the shortcut

- **WHEN** the manager activates the shortcut
- **THEN** the notices list opens
