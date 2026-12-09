## MODIFIED Requirements

### Requirement: Record check

Every portal customer record SHALL be checked before it reaches the list. A record SHALL pass only when it has a non-blank customer code and company name, a non-blank seller, a band exactly "high" or "medium", and a non-blank main reason. A record that fails SHALL be omitted, counted in the record-problem notice, and SHALL NOT break the list. Low-risk records SHALL be omitted silently. The portal's summary counts SHALL remain authoritative and SHALL NOT be reduced to match omitted records. The notice SHALL reveal only the number of rejected records.

#### Scenario: Invalid records are isolated

- **WHEN** a response contains valid high and medium customers alongside a blank name, missing reason, unknown band, null item, and low-risk item
- **THEN** only valid high and medium customers appear, four invalid records are reported, and the server counts remain visible

#### Scenario: All portal records invalid

- **WHEN** every customer item fails validation but the response envelope is valid
- **THEN** the list shows the empty message and the count of rejected records without an error

#### Scenario: Invalid response envelope

- **WHEN** the response lacks valid counts, source, scoring date, or customer array
- **THEN** the read fails with retryable error feedback and no sample records
