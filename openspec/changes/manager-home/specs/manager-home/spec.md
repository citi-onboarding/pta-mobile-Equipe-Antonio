## Purpose

Gives the sales manager, away from the office, the main commercial numbers on her phone: the revenue of the last closed week (Monday to Sunday, in Recife time) and its change against the week before it, and today's late customers and customers at churn risk, always saying which week and which day the numbers describe, how fresh they are and whether the phone is offline.

## ADDED Requirements

### Requirement: Overview layout

The overview SHALL show its four indicators in this order: weekly revenue, comparison with the previous week, late customers, and customers at risk. It SHALL group them in two separate sections, each with its own title: "Semana passada (<first day> a <last day>)", holding the two revenue indicators of the last closed week, and "Hoje", holding the late and at-risk customers, which describe today's situation. It SHALL keep every indicator clear of the phone's status bar and navigation area.

#### Scenario: Four indicators in order

- **WHEN** the manager opens the overview
- **THEN** she sees, from top to bottom, the weekly revenue, the comparison with the previous week, the late customers, and the customers at risk

#### Scenario: The week and today in separate sections

- **WHEN** the manager opens the overview
- **THEN** the section "Semana passada (16/11 a 22/11)" holds the weekly revenue and the comparison and no customer indicator, and the section "Hoje", below it, holds the late customers and the customers at risk and no revenue indicator

#### Scenario: Content clear of the system bars

- **WHEN** the phone reserves 47 points at the top and 34 points at the bottom for its system bars
- **THEN** the overview starts below the top area and ends above the bottom area

### Requirement: Last closed week

The revenue indicators SHALL describe the last closed week. A week runs from Monday 00:00 to Sunday 23:59 in Recife time (UTC−3) and closes when its Sunday ends there, so on every day the last closed week is the Monday-to-Sunday week before the current one. The week SHALL change only when Monday starts in Recife, whatever the phone's time zone. The title above the two revenue indicators SHALL name the week as "Semana passada (<first day> a <last day>)", each day written as day and month; the indicators themselves SHALL NOT repeat the week.

#### Scenario: On a Sunday the current week has not closed

- **WHEN** it is Sunday 29/11/2026, 23:59 in Recife
- **THEN** the last closed week runs from Monday 16/11/2026 to Sunday 22/11/2026, not the week that ends that Sunday

#### Scenario: On a Monday the week that ended yesterday is the last closed one

- **WHEN** it is Monday 30/11/2026, 00:00 in Recife
- **THEN** the last closed week runs from Monday 23/11/2026 to Sunday 29/11/2026

#### Scenario: Phone ahead of Recife

- **WHEN** the phone is set to Lisbon time and it is Monday 30/11/2026, 02:30 there (Sunday 23:30 in Recife)
- **THEN** the last closed week runs from Monday 16/11/2026 to Sunday 22/11/2026

#### Scenario: Phone behind Recife

- **WHEN** the phone is set to Manaus time and it is Sunday 29/11/2026, 23:30 there (Monday 00:30 in Recife)
- **THEN** the last closed week runs from Monday 23/11/2026 to Sunday 29/11/2026

#### Scenario: The last closed week crosses the turn of the year

- **WHEN** it is Monday 04/01/2027, 08:00 in Recife
- **THEN** the last closed week runs from Monday 28/12/2026 to Sunday 03/01/2027, under the title "Semana passada (28/12 a 03/01)"

#### Scenario: The week title says which week the revenue shows

- **WHEN** the numbers describe the week from 16/11/2026 to 22/11/2026
- **THEN** the title above the two revenue indicators reads "Semana passada (16/11 a 22/11)", and neither revenue indicator repeats the week

### Requirement: Weekly revenue indicator

The app SHALL show the revenue of the last closed week in reais with cents and, on the same indicator, its change against the week before it as a signed whole percentage.

#### Scenario: Revenue grows against the week before

- **WHEN** the last closed week revenue is 4825000 cents and the week before it had 4308036 cents
- **THEN** the revenue indicator shows "Faturamento da semana", "R$ 48.250,00" and "+12% vs. semana anterior"

#### Scenario: Revenue falls against the week before

- **WHEN** the last closed week revenue is 3000000 cents and the week before it had 4000000 cents
- **THEN** the revenue indicator shows "-25% vs. semana anterior"

#### Scenario: Revenue does not change

- **WHEN** the last closed week and the week before it both have 4000000 cents
- **THEN** the revenue indicator shows "0% vs. semana anterior", without a sign

#### Scenario: The week before has no revenue

- **WHEN** the week before the last closed week has 0 cents or less
- **THEN** the revenue indicator shows "sem semana anterior para comparar" and no percentage

### Requirement: Previous week comparison indicator

The app SHALL show, as an indicator of its own, the percentage change of the last closed week against the week before it and the revenue of the week before it in reais. The percentage SHALL be rounded to the nearest whole number, with halves rounded away from zero, so a rise and a fall of the same size show the same number.

#### Scenario: Comparison with the week before

- **WHEN** the last closed week revenue is 4825000 cents and the week before it had 4308036 cents
- **THEN** the comparison indicator shows "Comparação com a semana anterior", "+12%" and "R$ 43.080,36 na semana anterior"

#### Scenario: Halves round away from zero

- **WHEN** the change is exactly +12.5% or exactly -12.5%
- **THEN** the comparison indicator shows "+13%" or "-13%"

#### Scenario: A change below half a percent

- **WHEN** the change is -0.4%
- **THEN** the comparison indicator shows "0%", never "-0%"

#### Scenario: Nothing to compare

- **WHEN** the week before the last closed week has 0 cents or less
- **THEN** the comparison indicator shows "—" and "sem semana anterior para comparar"

### Requirement: Late customers indicator

The app SHALL show how many customers have at least one overdue receivable today and the total overdue amount in reais, under the title "Hoje", so it is not read as a number of the last closed week.

#### Scenario: Customers with overdue receivables

- **WHEN** 6 customers are late with 1850050 cents overdue
- **THEN** the late customers indicator shows "Clientes em atraso", "6" and "R$ 18.500,50 vencidos"

#### Scenario: No late customers

- **WHEN** no customer is late
- **THEN** the late customers indicator shows "0" and "nenhum título vencido"

### Requirement: At-risk customers indicator

The app SHALL show how many active customers are at high and at medium churn risk today, under the title "Hoje", so it is not read as a number of the last closed week. Low-risk customers SHALL NOT be counted.

#### Scenario: Customers at risk

- **WHEN** 3 customers are at high risk and 2 at medium risk
- **THEN** the at-risk indicator shows "Clientes em risco" and "3 alto · 2 médio"

#### Scenario: No customers at risk

- **WHEN** no customer is at high or medium risk
- **THEN** the at-risk indicator shows "0 alto · 0 médio"

### Requirement: Sample data and update time

While the numbers are not served by the portal API, the app SHALL show fixed sample numbers and SHALL mark each indicator with "dados de exemplo". Below the indicators the app SHALL show when the numbers were obtained, in local time and 24-hour format, adding the day and month when that was not today. The update time SHALL change only when the numbers are obtained again, never by itself.

#### Scenario: Sample numbers on opening

- **WHEN** the manager opens the app on Tuesday 24/11/2026
- **THEN** the week title reads "Semana passada (16/11 a 22/11)", the revenue indicator shows "R$ 48.250,00" and "+12% vs. semana anterior", and each of the four indicators shows "dados de exemplo"

#### Scenario: Real numbers carry no sample notice

- **WHEN** the numbers shown are not sample data
- **THEN** no indicator shows "dados de exemplo"

#### Scenario: Update time

- **WHEN** the numbers were obtained at 14:32
- **THEN** the app shows "atualizado às 14:32" below the indicators

#### Scenario: Early hours keep two digits

- **WHEN** the numbers were obtained at 07:05
- **THEN** the app shows "atualizado às 07:05"

#### Scenario: Numbers obtained on an earlier day

- **WHEN** today is 24/11 and the numbers were obtained on 23/11 at 14:32
- **THEN** the app shows "atualizado em 23/11 às 14:32"

#### Scenario: Update time survives a connection change

- **WHEN** the numbers were obtained at 14:32 and, later, the phone loses its connection
- **THEN** the app still shows "atualizado às 14:32"

### Requirement: No-connection notice

The app SHALL announce a lost connection once and preserve any complete reading already loaded in memory, including its original update time. If the initial reading fails at the transport level without a pair in memory, the app SHALL show the saved aggregate reading when available with its dated connection notice and retry feedback, even when connectivity is reported as online or unknown. The app SHALL keep this dated view until a complete reading succeeds. Android, iOS and web use their respective connectivity reports.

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

### Requirement: Money formatting

The app SHALL receive money as integer cents and SHALL turn it into Brazilian reais only when showing it: "R$", a space, the reais with "." between thousands, "," and always two digits of cents. Amounts and counts on the overview SHALL use tabular figures, so their digits line up.

#### Scenario: Thousands and cents

- **WHEN** the amount is 123456 cents
- **THEN** the text is "R$ 1.234,56"

#### Scenario: Millions

- **WHEN** the amount is 123456789 cents
- **THEN** the text is "R$ 1.234.567,89"

#### Scenario: Zero and amounts below one real

- **WHEN** the amount is 0, 5 or 50 cents
- **THEN** the text is "R$ 0,00", "R$ 0,05" or "R$ 0,50"

#### Scenario: Negative amounts

- **WHEN** the amount is -123456 cents
- **THEN** the text is "-R$ 1.234,56"

#### Scenario: Amount that is not whole cents

- **WHEN** the amount is not a whole number of cents, such as 10.5
- **THEN** the formatting is refused with an error instead of showing a rounded value

#### Scenario: Tabular figures

- **WHEN** the overview shows the revenue "R$ 48.250,00", the late customers count "6" and the overdue total "R$ 18.500,50 vencidos"
- **THEN** each of them uses tabular figures

### Requirement: Accessibility

Each indicator SHALL be read by screen readers as one item that joins its title, its value, its detail and, when present, the sample-data notice. The week title and the "Hoje" title SHALL be announced as headers, and they SHALL be the overview's only headers.

#### Scenario: Screen reader reads an indicator

- **WHEN** a screen reader focuses the revenue indicator showing sample data
- **THEN** it reads "Faturamento da semana, R$ 48.250,00, +12% vs. semana anterior, dados de exemplo"

#### Scenario: Screen reader finds the titles

- **WHEN** a screen reader lists the headers of the overview for the week 16/11/2026 to 22/11/2026
- **THEN** it finds, in this order, "Semana passada (16/11 a 22/11)" and "Hoje"
