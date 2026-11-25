## Purpose

Gives the sales manager, away from the office, the week's main commercial numbers on her phone: revenue and its change against the previous week, late customers, and customers at churn risk, always saying how fresh the numbers are and whether the phone is offline.

## ADDED Requirements

### Requirement: Overview layout

The overview SHALL show its four indicators in this order: weekly revenue, comparison with the previous week, late customers, and customers at risk. It SHALL keep every indicator clear of the phone's status bar and navigation area.

#### Scenario: Four indicators in order

- **WHEN** the manager opens the overview
- **THEN** she sees, from top to bottom, the weekly revenue, the comparison with the previous week, the late customers, and the customers at risk

#### Scenario: Content clear of the system bars

- **WHEN** the phone reserves 47 points at the top and 34 points at the bottom for its system bars
- **THEN** the overview starts below the top area and ends above the bottom area

### Requirement: Weekly revenue indicator

The app SHALL show the current week's revenue in reais with cents and, on the same indicator, its change against the previous week as a signed whole percentage.

#### Scenario: Revenue grows against the previous week

- **WHEN** the current week revenue is 4825000 cents and the previous week revenue is 4308036 cents
- **THEN** the revenue indicator shows "Faturamento da semana", "R$ 48.250,00" and "+12% vs. semana anterior"

#### Scenario: Revenue falls against the previous week

- **WHEN** the current week revenue is 3000000 cents and the previous week revenue is 4000000 cents
- **THEN** the revenue indicator shows "-25% vs. semana anterior"

#### Scenario: Revenue does not change

- **WHEN** the current and the previous week revenues are both 4000000 cents
- **THEN** the revenue indicator shows "0% vs. semana anterior", without a sign

#### Scenario: Previous week has no revenue

- **WHEN** the previous week revenue is 0 cents
- **THEN** the revenue indicator shows "sem semana anterior para comparar" and no percentage

### Requirement: Previous week comparison indicator

The app SHALL show, as an indicator of its own, the percentage change against the previous week and the previous week's revenue in reais. The percentage SHALL be rounded to the nearest whole number, with halves rounded away from zero, so a rise and a fall of the same size show the same number.

#### Scenario: Comparison with the previous week

- **WHEN** the current week revenue is 4825000 cents and the previous week revenue is 4308036 cents
- **THEN** the comparison indicator shows "Comparação com a semana anterior", "+12%" and "R$ 43.080,36 na semana anterior"

#### Scenario: Halves round away from zero

- **WHEN** the change is exactly +12.5% or exactly -12.5%
- **THEN** the comparison indicator shows "+13%" or "-13%"

#### Scenario: A change below half a percent

- **WHEN** the change is -0.4%
- **THEN** the comparison indicator shows "0%", never "-0%"

#### Scenario: Nothing to compare

- **WHEN** the previous week revenue is 0 cents
- **THEN** the comparison indicator shows "—" and "sem semana anterior para comparar"

### Requirement: Late customers indicator

The app SHALL show how many customers have at least one overdue receivable and the total overdue amount in reais.

#### Scenario: Customers with overdue receivables

- **WHEN** 6 customers are late with 1850050 cents overdue
- **THEN** the late customers indicator shows "Clientes em atraso", "6" and "R$ 18.500,50 vencidos"

#### Scenario: No late customers

- **WHEN** no customer is late
- **THEN** the late customers indicator shows "0" and "nenhum título vencido"

### Requirement: At-risk customers indicator

The app SHALL show how many active customers are at high and at medium churn risk. Low-risk customers SHALL NOT be counted.

#### Scenario: Customers at risk

- **WHEN** 3 customers are at high risk and 2 at medium risk
- **THEN** the at-risk indicator shows "Clientes em risco" and "3 alto · 2 médio"

#### Scenario: No customers at risk

- **WHEN** no customer is at high or medium risk
- **THEN** the at-risk indicator shows "0 alto · 0 médio"

### Requirement: Sample data and update time

While the numbers are not served by the portal API, the app SHALL show fixed sample numbers and SHALL mark each indicator with "dados de exemplo". Below the indicators the app SHALL show when the numbers were obtained, in local time and 24-hour format, adding the day and month when that was not today. The update time SHALL change only when the numbers are obtained again, never by itself.

#### Scenario: Sample numbers on opening

- **WHEN** the manager opens the app
- **THEN** the revenue indicator shows "R$ 48.250,00" and "+12% vs. semana anterior", and each of the four indicators shows "dados de exemplo"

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

The app SHALL tell the manager when the phone has no internet connection, SHALL have the screen reader say so once when the connection is lost, and SHALL keep the indicators and the update time on screen. It SHALL NOT warn while the connection state is still unknown. On Android the state comes from the operating system, which reports both a lost connection and a network that is connected but cannot reach the internet; on iOS it comes from the operating system's connection state; on the web it comes from the browser's online status.

#### Scenario: Phone without internet

- **WHEN** the phone has no internet connection
- **THEN** the app shows "Sem conexão" and "Mostrando os últimos números carregados." as an alert, and still shows the four indicators and the update time

#### Scenario: Network without internet on Android

- **WHEN** an Android phone is connected to a Wi-Fi or mobile network and the operating system reports that the internet cannot be reached
- **THEN** the app shows the "Sem conexão" notice

#### Scenario: Screen reader announcement

- **WHEN** the connection is lost
- **THEN** the screen reader says "Sem conexão. Mostrando os últimos números carregados." once, without the manager moving to the notice, and does not say it again while the phone stays offline

#### Scenario: Connection returns

- **WHEN** the phone was offline and the connection comes back
- **THEN** the "Sem conexão" notice disappears

#### Scenario: Connection state unknown

- **WHEN** the connection state has not been determined yet
- **THEN** the app does not show "Sem conexão"

### Requirement: Money formatting

The app SHALL receive money as integer cents and SHALL turn it into Brazilian reais only when showing it: "R$", a space, the reais with "." between thousands, "," and always two digits of cents.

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

### Requirement: Accessibility

Each indicator SHALL be read by screen readers as one item that joins its title, value, detail and, when present, the sample-data notice. The overview title SHALL be announced as a header.

#### Scenario: Screen reader reads an indicator

- **WHEN** a screen reader focuses the revenue indicator showing sample data
- **THEN** it reads "Faturamento da semana, R$ 48.250,00, +12% vs. semana anterior, dados de exemplo"

#### Scenario: Screen reader finds the title

- **WHEN** a screen reader lists the headers of the screen
- **THEN** it finds "Esta semana"
