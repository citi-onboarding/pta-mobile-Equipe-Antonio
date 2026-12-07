## ADDED Requirements

### Requirement: Record check

Every record SHALL be checked before it reaches the list. A record SHALL pass only when it has: a customer with a non-blank identifier, a non-blank name and a true-or-false active flag; a seller with a non-blank identifier and a non-blank name; a band that is exactly "high", "medium" or "low"; a non-blank reason; and a calculation date that is a calendar date written as YYYY-MM-DD. A record that fails the check SHALL be left out: it SHALL NOT be listed, SHALL NOT enter the counts and SHALL NOT replace another record of the same customer. The list SHALL NOT break because of such a record. When at least one record was left out, the list SHALL say how many, next to its counts: "1 registro com problema não aparece" for one, "<n> registros com problema não aparecem" for more than one. The notice SHALL show only the count, never the content of a rejected record. When no record was left out, the notice SHALL NOT appear. The notice SHALL appear with the listed customers or with the empty message, and SHALL NOT appear while the read is pending or after it failed.

#### Scenario: A record without a seller

- **WHEN** the read answers with two valid customers at high risk and one record without a seller
- **THEN** the list shows the two customers, "2 alto · 0 médio" and "1 registro com problema não aparece", and does not break

#### Scenario: An unknown band

- **WHEN** the read answers with a valid customer at high risk, one record with the band "critical" and one with the band "HIGH"
- **THEN** the list shows the valid customer and "2 registros com problema não aparecem"

#### Scenario: Blank or missing fields

- **WHEN** a record has a blank customer name, a blank seller name, a blank reason, a missing customer identifier, an active flag that is not true or false, or is not a record at all
- **THEN** that record is left out and counted in the notice

#### Scenario: A calculation date that is not a calendar date

- **WHEN** a customer at high risk was calculated on "2026-02-30", "23/11/2026" or "2026-11-23T00:00:00Z"
- **THEN** that record is left out and counted in the notice, and the list shows the other customers without an error

#### Scenario: Every record left out

- **WHEN** every record of the read fails the check
- **THEN** the list shows "Nenhum cliente em risco agora" and the notice with the number of records left out

#### Scenario: Nothing left out

- **WHEN** every record of the read passes the check
- **THEN** the list shows no notice of records with a problem

#### Scenario: A rejected record does not replace a valid one

- **WHEN** the read answers with a valid record of customer "A" at high risk calculated on 16/11/2026 and a record of "A" without a seller calculated on 23/11/2026
- **THEN** the list shows "A" with the record of 16/11/2026, and the notice counts one record left out

#### Scenario: The sample records all pass

- **WHEN** the manager opens the sample list
- **THEN** no record is left out, the list shows "3 alto · 2 médio" and no notice of records with a problem

#### Scenario: No notice while loading or after a failure

- **WHEN** the read is pending, or the read failed
- **THEN** the list shows no notice of records with a problem

### Requirement: Long lists

The list SHALL handle the number of customers a real portfolio produces without drawing every row at once: it SHALL draw the rows as the manager scrolls to them, while the counts SHALL still cover every listed customer.

#### Scenario: Sixty customers at risk

- **WHEN** the read answers with sixty valid customers at high risk
- **THEN** the list shows "60 alto · 0 médio" and draws fewer than sixty rows before the manager scrolls

## MODIFIED Requirements

### Requirement: Loading, success, empty and error states

The list SHALL tell the manager what is happening with the read of the records. While the read is pending it SHALL indicate that it is loading. When the read succeeds with eligible customers it SHALL show them. When the read succeeds with no eligible customer it SHALL show "Nenhum cliente em risco agora". When the read fails it SHALL show an understandable message, without technical details, and a retry action; when a retry succeeds, the list SHALL replace the error. The sample records SHALL be readable without a network connection. A read SHALL count as a failed read when its answer comes without a list of records. A record that fails the record check SHALL NOT fail the read: it is left out and counted, as the record check requires.

#### Scenario: Pending read

- **WHEN** the manager opens the list and the read has not finished
- **THEN** the list indicates that it is loading and shows no customer, no empty message and no error

#### Scenario: No eligible customer

- **WHEN** the read succeeds and no customer is at high or medium risk
- **THEN** the list shows "Nenhum cliente em risco agora" and no customer rows

#### Scenario: Failed read

- **WHEN** the read fails
- **THEN** the list shows "Não foi possível carregar os clientes em risco." and a retry action, and shows neither customers nor the empty message

#### Scenario: Unreadable data

- **WHEN** the read answers without a list of records
- **THEN** the list shows the error and the retry action, instead of staying loading or breaking

#### Scenario: A bad date in a record that is not listed

- **WHEN** the read answers with a customer the list shows, and a low-risk customer and an inactive customer whose calculation dates are not calendar dates
- **THEN** the list shows the listed customer, no error, and "2 registros com problema não aparecem"

#### Scenario: Retry succeeds

- **WHEN** the manager taps the retry action after a failure and the new read succeeds
- **THEN** the list indicates loading while it reads, then shows the customers, and the error is gone

#### Scenario: Retry fails again

- **WHEN** the manager taps the retry action and the new read fails too
- **THEN** the error is shown again with the retry action

#### Scenario: Sample records offline

- **WHEN** the phone has no internet connection and the manager opens the list
- **THEN** the sample records load and are shown

### Requirement: Layout and accessibility

Every actionable control SHALL have an accessibility role and an accessibility label that contains its visible label, so a person who sees "Tentar novamente" can say it to voice control (WCAG 2.5.3); what the control does beyond its label SHALL be given as an accessibility hint. Its visible label SHALL meet WCAG AA contrast (at least 4.5:1) against the surface behind it, at rest and while pressed. Each row SHALL be read by screen readers as one item that joins customer, seller, band, reason and calculation date. The seller SHALL be announced without assuming a gender, as the customer's portfolio ("carteira de Patrícia"). The list title SHALL be announced as a header. The loading state SHALL be announced by TalkBack on Android and VoiceOver on iOS each time the list starts a read, without the manager moving to it, and the error SHALL be announced as an alert. The content SHALL stay clear of the phone's status bar and navigation area. The counts and the calculation dates SHALL use tabular figures, so their digits line up from row to row.

#### Scenario: Screen reader reads a row

- **WHEN** a screen reader focuses the first sample row
- **THEN** it reads "Construtora Exemplo, carteira de Patrícia, risco Alto, comprou 60% menos nos últimos 3 meses, calculado em 23/11/2026"

#### Scenario: Back control is a labeled button

- **WHEN** a screen reader lists the actionable controls of the list
- **THEN** it finds a button labeled "Voltar para a tela inicial"

#### Scenario: Retry action is a labeled button

- **WHEN** the read fails and a screen reader lists the actionable controls
- **THEN** it finds a button labeled "Tentar novamente", with the hint "Carrega a lista de clientes em risco outra vez"

#### Scenario: Control labels are readable

- **WHEN** the list shows its back control, and the read fails and shows its retry action
- **THEN** each label has a contrast of at least 4.5:1 against the surface behind it, at rest and while the control is pressed

#### Scenario: Spoken names contain the visible labels

- **WHEN** the list shows its back control, and the read fails and shows its retry action
- **THEN** the spoken name of each control contains its visible label: "Voltar" in "Voltar para a tela inicial", and "Tentar novamente"

#### Scenario: Numbers use tabular figures

- **WHEN** the list shows its counts and the calculation date of each row
- **THEN** they are drawn with tabular figures

#### Scenario: Overview indicator is a labeled button

- **WHEN** a screen reader focuses the "Clientes em risco" indicator on the overview
- **THEN** it reads the indicator as a button that opens the list of customers at risk

#### Scenario: Title and error announcements

- **WHEN** a screen reader lists the headers of the list, and the read fails
- **THEN** it finds the header "Clientes em risco" and the error is announced as an alert

#### Scenario: Loading is announced

- **WHEN** the manager opens the list, or taps the retry action after a failure
- **THEN** TalkBack and VoiceOver say "Carregando clientes em risco…" once for that read, without the manager moving to the indicator

#### Scenario: Content clear of the system bars

- **WHEN** the phone reserves 47 points at the top and 34 points at the bottom for its system bars
- **THEN** the content starts below the top area and ends above the bottom area
