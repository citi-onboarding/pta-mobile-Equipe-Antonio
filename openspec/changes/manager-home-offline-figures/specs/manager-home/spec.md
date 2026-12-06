## ADDED Requirements

### Requirement: Retain only the last complete aggregate reading

On Android and iOS the app SHALL retain the last successful complete reading in encrypted device storage. On the web the reading SHALL last only for the current page lifetime. It SHALL contain only a format version, the reported closed-week dates, current and previous revenue in integer cents, overdue customer count, overdue total in integer cents, the original fetch instant, and the session activity instant taken just before the request that produced the reading.

#### Scenario: A complete reading contains customer details in its source (T01)

- **WHEN** both readings succeed with underlying customer details
- **THEN** only the listed aggregates and metadata are retained, with the same fetch instant as the displayed update and the session activity instant taken before the request

#### Scenario: An incomplete reading or storage failure (T07, T08)

- **WHEN** only one reading succeeds, a refresh fails, or the encrypted store rejects a new write
- **THEN** a failed refresh preserves the previous complete reading and its instant, and a successful load remains visible even if saving it fails

#### Scenario: Unusable local data (T10)

- **WHEN** a stored value is missing, empty, unreadable, in an earlier format version (including version 1, which has no session activity instant), malformed, contains extra fields or has invalid dates or numbers
- **THEN** there is no offline reading, invalid data is discarded where storage permits, and no storage error interrupts recovery

#### Scenario: Saving and erasing overlap (T14, T15)

- **WHEN** a reading finishes after its session starts ending or a new session replaces it
- **THEN** it cannot restore erased data even after a new manager session opens, repeated erasure is safe, and repeated complete reads retain only the latest pair

#### Scenario: Browser page lifetime (T18)

- **WHEN** aggregate readings are saved and displayed on the web
- **THEN** they remain available in the current page and leave no persistent browser data

### Requirement: Display the original aggregate figures while recovering offline

The app SHALL use the original date, local time and week of the saved reading. It SHALL display real revenue, comparison and overdue totals without protected customer information, sample risk counts or a second update footer.

#### Scenario: Offline restart and recovery (T02, T03)

- **WHEN** the app opens offline with a saved manager token, including at either manager destination
- **THEN** it shows the connection notice and retry, adds only the available saved aggregates with their date and local time while they are within the offline session limit, and keeps protected navigation and sign-out closed until validation succeeds

#### Scenario: Stored amounts and comparisons (T09, T22)

- **WHEN** the latest reading includes zero previous revenue, zero overdue customers, or a negative overdue amount
- **THEN** the app shows the correct empty or negative presentation and formats the original date and time as “números de DD/MM às HHhMM”, including leading zeroes

#### Scenario: Accessible notice (T19)

- **WHEN** stored figures become available offline
- **THEN** the dated notice is an alert announced once, and the pending read itself announces nothing

## MODIFIED Requirements

### Requirement: No-connection notice

The app SHALL announce a lost connection once and preserve any complete reading already loaded in memory, including its original update time. If the initial reading fails at the transport level without a pair in memory, the app SHALL show the saved aggregate reading when available with its dated connection notice and retry feedback, even when connectivity is reported as online or unknown. This fallback follows a validated session, so the offline session limit does not apply to it. The app SHALL keep this dated view until a complete reading succeeds. Android, iOS and web use their respective connectivity reports.

#### Scenario: Phone without internet after a complete reading

- **WHEN** the phone loses connection after a complete reading
- **THEN** the app shows “Sem conexão” and “Mostrando os últimos números carregados.” as an alert and keeps the original indicators and update time

#### Scenario: Phone without internet before a complete reading

- **WHEN** the initial load fails at the transport level and no saved or in-memory pair is available
- **THEN** the app offers the existing retryable error feedback without inventing figures

#### Scenario: Network without internet on Android

- **WHEN** Android reports that a connected network cannot reach the internet
- **THEN** the app shows the connection notice with the most recent available reading

#### Scenario: Screen reader announcement

- **WHEN** connection is lost after a complete reading
- **THEN** the app announces the notice once while the connection remains lost, without requiring the manager to move focus

#### Scenario: Connection returns

- **WHEN** connectivity returns
- **THEN** the connection-only notice clears, and any dated notice attached to saved figures remains until a successful load

#### Scenario: Connection state unknown

- **WHEN** connectivity has not been determined and no transport failure has occurred
- **THEN** the app does not display a connection notice

#### Scenario: Transport failure and successful retry (T04, T06)

- **WHEN** the initial dashboard load times out or fails on the network without an in-memory pair and the manager retries successfully
- **THEN** the app first shows the saved figures and their dated notice once alongside the load error and retry action, then replaces them with the new figures and ordinary update time

#### Scenario: HTTP or response validation failure (T05)

- **WHEN** the initial dashboard load receives 401, another HTTP error or an invalid response
- **THEN** the app never introduces a saved reading because of that failure
