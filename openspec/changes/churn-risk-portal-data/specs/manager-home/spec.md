## MODIFIED Requirements

### Requirement: Risk indicator

When a successful manager reading includes risk aggregates, the overview SHALL show the high and medium counts as "<high> alto · <medium> médio", the calculation date as "calculado em DD/MM/AAAA", and the provisional notice when the score source is `days_rule`. It SHALL use the server's counts, not a count of validated list rows. When the risk request fails, the overview SHALL keep revenue and overdue figures available and show a pressable risk card with "—" and "não foi possível carregar". While no current or stored reading is available, the overview SHALL show no risk card or sample risk count. Stored risk aggregates SHALL be shown when available.

#### Scenario: Real risk aggregates

- **WHEN** a successful home read reports 9 high and 14 medium customers scored on 07/12/2026
- **THEN** the card shows "9 alto · 14 médio" and "calculado em 07/12/2026"

#### Scenario: Risk scoring is provisional

- **WHEN** the home reading's source is `days_rule`
- **THEN** the risk card shows "Nota provisória: dias sem comprar" and includes it in its accessible name

#### Scenario: Risk request fails independently

- **WHEN** the risk request fails while revenue and overdue requests succeed
- **THEN** those two figures remain visible and the risk card says "—" and "não foi possível carregar"

#### Scenario: No reading available

- **WHEN** the overview is initially loading or has a load error without stored figures
- **THEN** it shows no risk card and no sample risk counts
