## MODIFIED Requirements

### Requirement: Retain only the last complete aggregate reading

On Android and iOS the app SHALL retain the last successful complete reading in encrypted device storage; on web it SHALL last only for the current page lifetime. In addition to the existing aggregate fields, the versioned record SHALL contain either null or the risk high count, medium count, scoring date, and source. It SHALL contain no risk customer name, code, or other customer detail. A successful home reading with a failed risk request SHALL store `risk: null` as part of that same reading. Existing expiry and erasure rules SHALL apply. Earlier record versions and malformed or extra-field records SHALL be discarded.

#### Scenario: Risk aggregates are retained without customer details

- **WHEN** a complete home reading succeeds with risk customers in its source response
- **THEN** the stored record contains only the high and medium counts, scoring date, and source in its risk field, with no customer name or code

#### Scenario: Risk request failure

- **WHEN** revenue and overdue succeed but the risk request fails
- **THEN** the saved reading contains `risk: null`

#### Scenario: Version two record

- **WHEN** a version two offline record is read
- **THEN** it is discarded without interrupting recovery

### Requirement: Display available saved aggregates while recovering offline

When a saved manager session is restored offline within its existing validity window, the app SHALL show saved risk aggregates, their original calculation date, and the provisional notice when applicable. The risk card SHALL not open the risk list from the offline startup view. A missing or null risk aggregate SHALL produce no risk card. The existing dated offline figures notice SHALL remain visible.

#### Scenario: Offline startup with saved risk

- **WHEN** the app opens offline with a recent saved record containing risk aggregates
- **THEN** the offline view shows the counts, calculation date, conditional provisional notice, and existing dated notice, without an active list action

#### Scenario: Offline startup without saved risk

- **WHEN** the saved reading has null risk
- **THEN** the offline view shows no risk card
