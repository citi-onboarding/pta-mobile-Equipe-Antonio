## Purpose

Lets the sales manager, away from the office, see which active customers are at high or medium risk of leaving, who looks after each one and why, using clearly fictional sample data until the churn model serves the real records in sprint 3.

## ADDED Requirements

### Requirement: Risk record

Each customer at risk SHALL be described by the customer, the responsible seller, the risk band (high, medium or low), the main reason in plain language and the date the risk was calculated. Records SHALL be read-only: the manager can neither edit nor delete them. Sample customers SHALL carry fictional names that make it obvious they are not real. The visible row SHALL label the seller as the customer's portfolio, "Carteira de <name>", so the name is not read as a contact of the customer.

#### Scenario: A record carries everything the manager needs

- **WHEN** the list shows a customer at risk
- **THEN** it shows the customer, the seller, the band, the main reason and the calculation date of that record

#### Scenario: The seller is labeled

- **WHEN** the list shows a customer of the seller "Patrícia"
- **THEN** its row shows "Carteira de Patrícia"

#### Scenario: Sample customers are recognizably fictional

- **WHEN** the manager reads the sample list
- **THEN** every customer name contains the word "Exemplo", and no name, document number or contact belongs to a real person or company

### Requirement: Eligibility and order

The list SHALL show each active customer at high or medium risk exactly once. It SHALL NOT show customers at low risk or customers that are not active. High-risk customers SHALL come before medium-risk customers; customers of the same band SHALL keep the order in which the source supplies them, so the same data always produces the same list. When the source supplies the same customer more than once, the list SHALL keep only the record with the most recent calculation date, or the first one when the dates are equal, and SHALL decide eligibility on that record alone: a customer whose most recent record is at low risk or not active SHALL NOT be listed, even when an older record placed them at high or medium risk. A customer supplied more than once SHALL take, inside its band, the position of its first appearance in the source. The list SHALL NOT offer search, sorting controls, updates or deletion.

#### Scenario: Medium risk comes after high risk

- **WHEN** the source supplies a medium-risk customer before a high-risk customer
- **THEN** the high-risk customer is listed first

#### Scenario: Same band keeps the supplied order

- **WHEN** the source supplies two high-risk customers, "A" and then "B"
- **THEN** the list shows "A" before "B", every time it loads

#### Scenario: Low risk and inactive customers are left out

- **WHEN** the source supplies a low-risk customer and an inactive customer at high risk
- **THEN** neither of them is listed

#### Scenario: A customer supplied twice is listed once

- **WHEN** the source supplies the same customer with calculation dates 16/11/2026 and 23/11/2026
- **THEN** the list shows that customer once, with the calculation date 23/11/2026

#### Scenario: The most recent record decides eligibility

- **WHEN** the source supplies a customer at high risk calculated on 16/11/2026 and the same customer at low risk calculated on 23/11/2026, and another customer at high risk calculated on 16/11/2026 and the same customer, no longer active, calculated on 23/11/2026
- **THEN** neither customer is listed

#### Scenario: A customer supplied twice keeps its first position

- **WHEN** the source supplies the high-risk customers "A", "B" and then "A" again with a more recent calculation date
- **THEN** the list shows "A" before "B", with the more recent record of "A"

### Requirement: Risk band badge

The list SHALL show the band of each customer as a badge that writes the band name, "Alto" or "Médio", in the visible text, next to an icon: an alert triangle for high and an alert circle for medium. The badge colors SHALL come from the design tokens, with a different color for each band, and color SHALL NOT be the only way to tell the bands apart. Text and background in the badge SHALL meet WCAG AA contrast; the icon SHALL take the color of the band's text. The icon SHALL be hidden from screen readers, because the band name already says the band.

#### Scenario: High band badge

- **WHEN** a customer is at high risk
- **THEN** its row shows a badge with an alert triangle icon and the text "Alto"

#### Scenario: Medium band badge

- **WHEN** a customer is at medium risk
- **THEN** its row shows a badge with an alert circle icon and the text "Médio"

#### Scenario: Bands look different

- **WHEN** the list shows a high-risk and a medium-risk customer
- **THEN** their badges use different colors, both taken from the design tokens, and different icon shapes

#### Scenario: Badge icon is not announced

- **WHEN** a screen reader reaches a badge icon
- **THEN** the icon is hidden from it, and the row still announces the band by its name

### Requirement: Calculation date

Each record SHALL carry the date its risk was calculated, as a calendar date without time of day. The list SHALL show it on each row as "calculado em DD/MM/AAAA", in Brazilian format, the same on Android, the web and in tests, whatever the time zone of the phone. The calculation date SHALL be independent of the moment the screen is opened: opening the list again SHALL NOT change it, and the list SHALL NOT show an "atualizado às" time, which the overview uses for the moment its numbers were read.

#### Scenario: Calculation date of a row

- **WHEN** a record was calculated on 23/11/2026
- **THEN** its row shows "calculado em 23/11/2026"

#### Scenario: Time zone does not move the date

- **WHEN** a record was calculated on 23/11/2026 and the phone is in a time zone behind or ahead of Brasília
- **THEN** its row still shows "calculado em 23/11/2026"

#### Scenario: Opening later does not change it

- **WHEN** the manager opens the list on 24/11/2026 at 21:37 for records calculated on 23/11/2026
- **THEN** each row shows "calculado em 23/11/2026" and no row shows an "atualizado às" time

#### Scenario: Single-digit day and month keep two digits

- **WHEN** a record was calculated on 05/03/2026
- **THEN** its row shows "calculado em 05/03/2026"

### Requirement: Sample data notice

While the records are not served by the portal API, the list SHALL show fixed sample records and SHALL show the notice "dados de exemplo", also when the sample list is empty. When the records are not sample data, the list SHALL NOT show the notice. The notice SHALL NOT appear while the read is pending or after it failed, because there is no data to mark.

#### Scenario: Sample list on opening

- **WHEN** the manager opens the list and the read succeeds with the sample records
- **THEN** the list shows "dados de exemplo"

#### Scenario: First sample row

- **WHEN** the sample list loads
- **THEN** its first row shows "Construtora Exemplo", "Carteira de Patrícia", "Alto" and "comprou 60% menos nos últimos 3 meses"

#### Scenario: Every row has a readable reason, a badge and a date

- **WHEN** the sample list loads
- **THEN** each listed customer shows a reason in plain language, a labeled badge and "calculado em" followed by its calculation date

#### Scenario: Real records carry no sample notice

- **WHEN** the records shown are not sample data
- **THEN** the list does not show "dados de exemplo"

#### Scenario: Empty sample list keeps the notice

- **WHEN** the read succeeds with sample records and none is eligible
- **THEN** the list shows "dados de exemplo" next to the empty message

### Requirement: Counts of the list

The list SHALL show how many customers it lists at high and at medium risk, in the same words as the overview indicator: "3 alto · 2 médio". For the agreed sample records the counts SHALL be 3 high and 2 medium, the same numbers the overview indicator shows.

#### Scenario: Counts of the agreed sample

- **WHEN** the manager opens the sample list
- **THEN** it shows "3 alto · 2 médio" and lists five customers

#### Scenario: Counts follow the eligible customers only

- **WHEN** the source supplies one customer at high risk, one at low risk and one inactive customer at medium risk
- **THEN** the list shows "1 alto · 0 médio"

### Requirement: Opening the list from the overview

The "Clientes em risco" indicator of the manager's overview SHALL open the list. The list SHALL offer a visible back control, and the platform's normal back navigation (the system back on Android and the browser's back on the web) SHALL work too; each of them SHALL return the manager to the overview. When the list was opened with no previous screen, such as a direct link on the web, the back control SHALL take the manager to the overview. The overview and the list SHALL show the same counts of customers at high and at medium risk for the same records.

#### Scenario: Open the list from the overview

- **WHEN** the manager taps the "Clientes em risco" indicator on the overview
- **THEN** the list opens and shows "3 alto · 2 médio", the counts the indicator showed

#### Scenario: Back control returns to the overview

- **WHEN** the manager taps the back control of the list
- **THEN** the overview is shown again, with its four indicators

#### Scenario: System back returns to the overview

- **WHEN** the manager uses the platform's back navigation from the list
- **THEN** the overview is shown again, with its four indicators

#### Scenario: Back control without history

- **WHEN** the list was opened directly, with no previous screen, and the manager taps the back control
- **THEN** the overview is shown

#### Scenario: Other indicators do not open the list

- **WHEN** the manager taps the revenue, comparison or late customers indicator
- **THEN** the list does not open

### Requirement: Loading, success, empty and error states

The list SHALL tell the manager what is happening with the read of the records. While the read is pending it SHALL indicate that it is loading. When the read succeeds with eligible customers it SHALL show them. When the read succeeds with no eligible customer it SHALL show "Nenhum cliente em risco agora". When the read fails it SHALL show an understandable message, without technical details, and a retry action; when a retry succeeds, the list SHALL replace the error. The sample records SHALL be readable without a network connection. A read SHALL count as a failed read when its answer comes without a list of records, or when the calculation date of a customer the list would show is not a calendar date. The date of a record the list would not show SHALL NOT fail the read.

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

- **WHEN** the read answers without a list of records, or with a calculation date that is not a calendar date for a customer the list would show
- **THEN** the list shows the error and the retry action, instead of staying loading or breaking

#### Scenario: A bad date in a record that is not listed

- **WHEN** the read answers with a customer the list shows, and a low-risk customer and an inactive customer whose calculation dates are not calendar dates
- **THEN** the list shows the listed customer and no error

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

Every actionable control SHALL have an accessibility role and an accessibility label that contains its visible label, so a person who sees "Tentar novamente" can say it to voice control (WCAG 2.5.3); what the control does beyond its label SHALL be given as an accessibility hint. Its visible label SHALL meet WCAG AA contrast (at least 4.5:1) against the surface behind it, at rest and while pressed. Each row SHALL be read by screen readers as one item that joins customer, seller, band, reason and calculation date. The seller SHALL be announced without assuming a gender, as the customer's portfolio ("carteira de Patrícia"). The list title SHALL be announced as a header. The loading state SHALL be announced and the error SHALL be announced as an alert. The content SHALL stay clear of the phone's status bar and navigation area. The counts and the calculation dates SHALL use tabular figures, so their digits line up from row to row.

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

#### Scenario: Content clear of the system bars

- **WHEN** the phone reserves 47 points at the top and 34 points at the bottom for its system bars
- **THEN** the content starts below the top area and ends above the bottom area
