## Purpose

Gives the sales manager, away from the office, the main commercial numbers on her phone: the revenue of the last closed week and its change against the week before it, and today's late customers and customers at churn risk, always saying which week and which day the numbers describe, how fresh they are and whether the phone is offline.

## ADDED Requirements

### Requirement: Overview layout

The overview SHALL show its four indicators in this order: weekly revenue, comparison with the previous week, late customers, and customers at risk. It SHALL group them in two separate sections, each with its own title: "Semana passada", holding the two revenue indicators of the last closed week, and "Hoje", holding the late and at-risk customers, which describe today's situation. It SHALL keep every indicator clear of the phone's status bar and navigation area.

#### Scenario: Four indicators in order

- **WHEN** the manager opens the overview
- **THEN** she sees, from top to bottom, the weekly revenue, the comparison with the previous week, the late customers, and the customers at risk

#### Scenario: The week and today in separate sections

- **WHEN** the manager opens the overview
- **THEN** the section "Semana passada" holds the weekly revenue and the comparison and no customer indicator, and the section "Hoje", below it, holds the late customers and the customers at risk and no revenue indicator

#### Scenario: Content clear of the system bars

- **WHEN** the phone reserves 47 points at the top and 34 points at the bottom for its system bars
- **THEN** the overview starts below the top area and ends above the bottom area

### Requirement: Last closed week

The revenue indicators SHALL describe the last closed week. A week runs from Monday to Sunday and closes when its Sunday ends, so on every day the last closed week is the Monday-to-Sunday week before the current one. The revenue indicator and the comparison indicator SHALL say "Semana passada (seg a dom)" and the first and last day of that week as day and month.

#### Scenario: On a Sunday the current week has not closed

- **WHEN** today is Sunday 29/11/2026, even late at night
- **THEN** the last closed week runs from Monday 16/11/2026 to Sunday 22/11/2026, not the week that ends that Sunday

#### Scenario: On a Monday the week that ended yesterday is the last closed one

- **WHEN** today is Monday 30/11/2026, from midnight on
- **THEN** the last closed week runs from Monday 23/11/2026 to Sunday 29/11/2026

#### Scenario: The last closed week crosses the turn of the year

- **WHEN** today is Monday 04/01/2027
- **THEN** the last closed week runs from Monday 28/12/2026 to Sunday 03/01/2027

#### Scenario: The revenue indicators say which week they show

- **WHEN** the numbers describe the week from 16/11 to 22/11
- **THEN** the revenue indicator and the comparison indicator each show "Semana passada (seg a dom), de 16/11 a 22/11"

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

- **WHEN** the week before the last closed week has 0 cents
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

- **WHEN** the week before the last closed week has 0 cents
- **THEN** the comparison indicator shows "—" and "sem semana anterior para comparar"

### Requirement: Late customers indicator

The app SHALL show how many customers have at least one overdue receivable today and the total overdue amount in reais, and SHALL say that the indicator describes today's situation, not the last closed week.

#### Scenario: Customers with overdue receivables

- **WHEN** 6 customers are late with 1850050 cents overdue
- **THEN** the late customers indicator shows "Clientes em atraso", "Situação de hoje", "6" and "R$ 18.500,50 vencidos"

#### Scenario: No late customers

- **WHEN** no customer is late
- **THEN** the late customers indicator shows "0" and "nenhum título vencido"

### Requirement: At-risk customers indicator

The app SHALL show how many active customers are at high and at medium churn risk today, and SHALL say that the indicator describes today's situation, not the last closed week. Low-risk customers SHALL NOT be counted.

#### Scenario: Customers at risk

- **WHEN** 3 customers are at high risk and 2 at medium risk
- **THEN** the at-risk indicator shows "Clientes em risco", "Situação de hoje" and "3 alto · 2 médio"

#### Scenario: No customers at risk

- **WHEN** no customer is at high or medium risk
- **THEN** the at-risk indicator shows "0 alto · 0 médio"

### Requirement: Sample data and update time

While the numbers are not served by the portal API, the app SHALL show fixed sample numbers and SHALL mark each indicator with "dados de exemplo". Below the indicators the app SHALL show when the numbers were obtained, in local time and 24-hour format, adding the day and month when that was not today. The update time SHALL change only when the numbers are obtained again, never by itself.

#### Scenario: Sample numbers on opening

- **WHEN** the manager opens the app on Tuesday 24/11/2026
- **THEN** the revenue indicator shows "R$ 48.250,00", "+12% vs. semana anterior" and "Semana passada (seg a dom), de 16/11 a 22/11", and each of the four indicators shows "dados de exemplo"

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

Each indicator SHALL be read by screen readers as one item that joins its title, the period it describes, its value, its detail and, when present, the sample-data notice. The overview title and the two section titles SHALL be announced as headers.

#### Scenario: Screen reader reads an indicator

- **WHEN** a screen reader focuses the revenue indicator showing sample data
- **THEN** it reads "Faturamento da semana, Semana passada (seg a dom), de 16/11 a 22/11, R$ 48.250,00, +12% vs. semana anterior, dados de exemplo"

#### Scenario: Screen reader finds the title

- **WHEN** a screen reader lists the headers of the screen
- **THEN** it finds, in this order, "Visão geral", a title that names no week, then "Semana passada" and "Hoje"
