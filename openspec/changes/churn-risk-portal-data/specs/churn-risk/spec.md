## MODIFIED Requirements

### Requirement: Sample data notice

When the API is not configured, the list SHALL show fixed fictional sample records and the notice "dados de exemplo", including when that sample list is empty. When the API is configured, the list SHALL use the portal response and SHALL NOT show the sample notice, including after a request failure. The notice SHALL NOT appear while a read is pending or after it failed.

#### Scenario: Sample list without configured API

- **WHEN** the manager opens the list with no configured API and the sample read succeeds
- **THEN** the list shows "dados de exemplo"

#### Scenario: Real records

- **WHEN** the portal read succeeds
- **THEN** the list shows the returned records and no sample notice

#### Scenario: Real read failure never falls back to samples

- **WHEN** a configured portal read fails
- **THEN** the list shows retryable error feedback and no sample customer

### Requirement: Counts of the list

The list SHALL show the portal's reported high- and medium-risk counts when a portal summary is available, even if invalid records are omitted from the rows. For sample data, counts SHALL continue to reflect the eligible sample records. The wording SHALL be "<high> alto · <medium> médio".

#### Scenario: Portal counts remain authoritative when a record is omitted

- **WHEN** the portal reports counts of 9 high and 14 medium and a malformed customer is omitted
- **THEN** the list shows "9 alto · 14 médio" and the record-problem notice

#### Scenario: Empty portal list

- **WHEN** the portal returns no customers and counts of zero
- **THEN** the list shows "0 alto · 0 médio" and "Nenhum cliente em risco agora"

### Requirement: Calculation date

The list SHALL show the summary calculation date as "calculado em DD/MM/AAAA" in Brazilian calendar-date format when a portal summary is present, including when no customers are listed. It SHALL show each row's calculation date as before.

#### Scenario: Portal summary date

- **WHEN** the portal summary was scored on 07/12/2026
- **THEN** the list shows "calculado em 07/12/2026"

### Requirement: Provisional score notice

When the portal summary source is `days_rule`, the list SHALL show "Nota provisória: dias sem comprar"; when the source is `model`, it SHALL NOT show that notice.

#### Scenario: Provisional scoring

- **WHEN** the portal reports source `days_rule`
- **THEN** the list shows "Nota provisória: dias sem comprar"

### Requirement: Loading, success, empty, error and offline states

The list SHALL indicate loading, show eligible high- and medium-risk customers on success, show "Nenhum cliente em risco agora" when there are none, and show an understandable retry action after an online read failure. When a configured API is known to be offline, the list SHALL show "Conecte-se para ver os clientes em risco", announce it as an alert, and show no rows, counts, or empty message. Sample data without a configured API SHALL remain readable offline. An offline transition SHALL discard any displayed portal list and prevent an in-flight or late response from restoring it; returning online SHALL trigger a new read. Unknown connectivity SHALL not prevent a read. A 401 SHALL be handled by session management, without a list error.

#### Scenario: Offline list

- **WHEN** the manager opens the list while offline and the API is configured
- **THEN** the connection message is announced and no request or list data is shown

#### Scenario: Connection returns

- **WHEN** connectivity returns while the list is open
- **THEN** the list reads the portal again

#### Scenario: Offline during an in-flight read

- **WHEN** connectivity drops before a portal response completes
- **THEN** no rows or counts are shown and the late response does not change the offline state

#### Scenario: Unknown connection state

- **WHEN** connectivity is unknown
- **THEN** the portal read proceeds
